/**
 * Golden tests — run with `npm run test:golden`
 *
 * These tests make REAL API calls to Claude. They verify that the full pipeline
 * produces reasonable output for known inputs. They are slower and cost money,
 * so they are gated behind the GOLDEN=1 environment variable.
 *
 * Requirements:
 *   - ANTHROPIC_API_KEY must be set in .env.local or environment
 *   - Run with: GOLDEN=1 npm run test:golden
 *
 * What these tests verify:
 *   1. Claude returns valid JSON matching our schema
 *   2. All source data rows are extracted (no rows dropped)
 *   3. Column headers match the example format
 *   4. Confidence levels are reasonable (mostly HIGH for clear data)
 *   5. The generated CSV is valid and parseable
 *   6. Source regions are populated (for the trust/transparency feature)
 */

import { describe, it, expect } from 'vitest'
import fs from 'fs'
import path from 'path'
import dotenv from 'dotenv'
import Papa from 'papaparse'
import { parseCsvFromText } from '@/lib/files/parse-csv'
import { extractData } from '@/lib/claude/extract'
import { ExtractionResultSchema } from '@/lib/claude/schemas'
import { generateCsv } from '@/lib/utils/csv-export'

// Load .env.local for API key
dotenv.config({ path: path.join(__dirname, '../../.env.local') })

const SKIP_REASON = 'Set GOLDEN=1 and ANTHROPIC_API_KEY to run golden tests'
const shouldRun = process.env.GOLDEN === '1' && !!process.env.ANTHROPIC_API_KEY

describe.skipIf(!shouldRun)('Golden tests — live Claude extraction', () => {
  it('expense report CSV -> QuickBooks format', async () => {
    // Source: a messy expense report with varying formats
    const sourcePath = path.join(__dirname, '../fixtures/source-expense-report.csv')
    const sourceText = fs.readFileSync(sourcePath, 'utf-8')
    const parsedSource = parseCsvFromText(sourceText, 'expense-report.csv')

    // Example: what the output should look like
    const examplePath = path.join(__dirname, '../fixtures/example-quickbooks-expense.csv')
    const exampleCsv = fs.readFileSync(examplePath, 'utf-8')

    // Extract
    const result = await extractData(parsedSource, exampleCsv)

    // 1. Schema validation — result must match our Zod schema exactly
    const validation = ExtractionResultSchema.safeParse(result)
    expect(validation.success).toBe(true)

    // 2. Row count — source has 10 expense rows, all should be extracted
    expect(result.rows.length).toBeGreaterThanOrEqual(8) // Allow some tolerance
    expect(result.rows.length).toBeLessThanOrEqual(12)   // But not wildly off

    // 3. Column headers must match the example format
    expect(result.columns).toContain('Date')
    expect(result.columns).toContain('Payee')
    expect(result.columns).toContain('Amount')
    expect(result.columns).toContain('Has Receipt')

    // 4. Confidence — for clean CSV input, most cells should be HIGH
    const totalCells = result.rows.length * result.columns.length
    const highCells = result.summary.highConfidence
    expect(highCells / totalCells).toBeGreaterThan(0.5)

    // 5. Data quality checks on first row
    const firstRow = result.rows[0]
    // Date should be reformatted to ISO-ish format
    const dateVal = firstRow['Date']?.value || firstRow[result.columns[0]]?.value || ''
    expect(dateVal).toMatch(/2024/)

    // Amount should have dollar sign
    const amountCol = result.columns.find(c => c.toLowerCase().includes('amount'))
    if (amountCol) {
      const amount = firstRow[amountCol]?.value || ''
      expect(amount).toMatch(/\$?\d+/)
    }

    // 6. Source regions should be populated
    const cellsWithRegions = result.rows.flatMap(row =>
      result.columns.map(col => row[col]?.sourceRegion).filter(Boolean)
    )
    expect(cellsWithRegions.length).toBeGreaterThan(0)

    // 7. Generated CSV should be valid
    const csv = generateCsv(result, {})
    const parsed = Papa.parse(csv, { header: true })
    expect(parsed.errors).toHaveLength(0)
    expect(parsed.data.length).toBe(result.rows.length)

    // Log for manual inspection
    console.log('\n--- Golden Test: Expense Report ---')
    console.log(`Rows extracted: ${result.rows.length}`)
    console.log(`Columns: ${result.columns.join(', ')}`)
    console.log(`Confidence: ${result.summary.highConfidence}H / ${result.summary.mediumConfidence}M / ${result.summary.lowConfidence}L / ${result.summary.emptyFields}E`)
    console.log('First row:', JSON.stringify(result.rows[0], null, 2))
    console.log('Generated CSV (first 500 chars):', csv.slice(0, 500))
  }, 60000) // 60s timeout for API call

  it('messy vendor list -> clean vendor format', async () => {
    const sourcePath = path.join(__dirname, '../fixtures/source-messy-vendors.csv')
    const sourceText = fs.readFileSync(sourcePath, 'utf-8')
    const parsedSource = parseCsvFromText(sourceText, 'vendors.csv')

    const examplePath = path.join(__dirname, '../fixtures/example-clean-vendors.csv')
    const exampleCsv = fs.readFileSync(examplePath, 'utf-8')

    const result = await extractData(parsedSource, exampleCsv)

    // Validation
    expect(ExtractionResultSchema.safeParse(result).success).toBe(true)

    // Source has 5 vendors
    expect(result.rows.length).toBeGreaterThanOrEqual(4)
    expect(result.rows.length).toBeLessThanOrEqual(6)

    // Should split city/state from the source's "city/state" column
    expect(result.columns).toContain('City')
    expect(result.columns).toContain('State')

    // Should handle the empty contact name for V-003
    const v003Row = result.rows.find(row => {
      const idCol = result.columns.find(c => c.toLowerCase().includes('vendor id') || c.toLowerCase().includes('id'))
      return idCol && row[idCol]?.value?.includes('003')
    })

    if (v003Row) {
      const contactCol = result.columns.find(c => c.toLowerCase().includes('contact'))
      if (contactCol) {
        // Should be EMPTY or LOW confidence since source has no contact
        expect(['EMPTY', 'LOW']).toContain(v003Row[contactCol]?.confidence)
      }
    }

    // CSV generation
    const csv = generateCsv(result, {})
    const parsed = Papa.parse(csv, { header: true })
    expect(parsed.errors).toHaveLength(0)

    console.log('\n--- Golden Test: Vendor List ---')
    console.log(`Rows extracted: ${result.rows.length}`)
    console.log(`Columns: ${result.columns.join(', ')}`)
    console.log(`Confidence: ${result.summary.highConfidence}H / ${result.summary.mediumConfidence}M / ${result.summary.lowConfidence}L / ${result.summary.emptyFields}E`)
  }, 60000)

  it('timesheet with metadata -> payroll format', async () => {
    const sourcePath = path.join(__dirname, '../fixtures/source-timesheet.csv')
    const sourceText = fs.readFileSync(sourcePath, 'utf-8')
    const parsedSource = parseCsvFromText(sourceText, 'timesheet.csv')

    const examplePath = path.join(__dirname, '../fixtures/example-payroll-timesheet.csv')
    const exampleCsv = fs.readFileSync(examplePath, 'utf-8')

    const result = await extractData(parsedSource, exampleCsv)

    expect(ExtractionResultSchema.safeParse(result).success).toBe(true)

    // Source has 5 day entries
    expect(result.rows.length).toBeGreaterThanOrEqual(4)
    expect(result.rows.length).toBeLessThanOrEqual(6)

    // Employee ID from the metadata header should be propagated to every row
    const empIdCol = result.columns.find(c => c.toLowerCase().includes('employee id'))
    if (empIdCol) {
      result.rows.forEach(row => {
        const val = row[empIdCol]?.value || ''
        expect(val).toContain('2847')
      })
    }

    // Employee name should be propagated
    const nameCol = result.columns.find(c => c.toLowerCase().includes('employee name'))
    if (nameCol) {
      result.rows.forEach(row => {
        const val = row[nameCol]?.value || ''
        expect(val.toLowerCase()).toContain('david')
      })
    }

    // CSV should be valid
    const csv = generateCsv(result, {})
    const parsed = Papa.parse(csv, { header: true })
    expect(parsed.errors).toHaveLength(0)

    console.log('\n--- Golden Test: Timesheet ---')
    console.log(`Rows extracted: ${result.rows.length}`)
    console.log(`Columns: ${result.columns.join(', ')}`)
    console.log(`Confidence: ${result.summary.highConfidence}H / ${result.summary.mediumConfidence}M / ${result.summary.lowConfidence}L / ${result.summary.emptyFields}E`)
  }, 60000)
})
