import { describe, it, expect } from 'vitest'
import Papa from 'papaparse'
import { generateCsv } from '@/lib/utils/csv-export'
import { MOCK_EXPENSE_EXTRACTION, MOCK_VENDOR_EXTRACTION } from '../fixtures/mock-claude-response'

describe('generateCsv', () => {
  it('generates valid CSV from extraction result with no edits', () => {
    const csv = generateCsv(MOCK_EXPENSE_EXTRACTION, {})
    const parsed = Papa.parse(csv, { header: true })

    expect(parsed.errors).toHaveLength(0)
    expect(parsed.data).toHaveLength(5)
    expect(parsed.meta.fields).toEqual([
      'Date', 'Payee', 'Category', 'Amount', 'Department', 'Notes', 'Has Receipt',
    ])

    // Check first row values
    const firstRow = parsed.data[0] as Record<string, string>
    expect(firstRow.Date).toBe('2024-03-14')
    expect(firstRow.Payee).toBe('John Smith')
    expect(firstRow.Amount).toBe('$87.50')
    expect(firstRow['Has Receipt']).toBe('Yes')
  })

  it('applies user edits over AI-extracted values', () => {
    const edits: Record<string, string> = {
      '0:Category': 'Business Meals',
      '2:Category': 'Marketing',
    }
    const csv = generateCsv(MOCK_EXPENSE_EXTRACTION, edits)
    const parsed = Papa.parse(csv, { header: true })

    const rows = parsed.data as Record<string, string>[]
    expect(rows[0].Category).toBe('Business Meals')  // edited
    expect(rows[1].Category).toBe('Travel')            // not edited
    expect(rows[2].Category).toBe('Marketing')         // edited
  })

  it('handles EMPTY cells (empty string in output)', () => {
    const csv = generateCsv(MOCK_VENDOR_EXTRACTION, {})
    const parsed = Papa.parse(csv, { header: true })

    const rows = parsed.data as Record<string, string>[]
    // V-003 has EMPTY contact name
    expect(rows[2]['Contact Name']).toBe('')
  })

  it('generates correct CSV when all cells are edited', () => {
    const edits: Record<string, string> = {}
    MOCK_VENDOR_EXTRACTION.rows.forEach((row, ri) => {
      MOCK_VENDOR_EXTRACTION.columns.forEach((col) => {
        edits[`${ri}:${col}`] = `custom-${ri}-${col}`
      })
    })

    const csv = generateCsv(MOCK_VENDOR_EXTRACTION, edits)
    const parsed = Papa.parse(csv, { header: true })
    const rows = parsed.data as Record<string, string>[]

    expect(rows[0]['Vendor ID']).toBe('custom-0-Vendor ID')
    expect(rows[1]['Email']).toBe('custom-1-Email')
  })

  it('preserves column order from extraction result', () => {
    const csv = generateCsv(MOCK_VENDOR_EXTRACTION, {})
    const firstLine = csv.split('\n')[0]
    // PapaParse may quote headers, so parse to verify order
    const parsed = Papa.parse(firstLine)
    expect((parsed.data[0] as string[]).map(s => s.trim())).toEqual(
      ['Vendor ID', 'Vendor Name', 'Contact Name', 'Phone', 'Email', 'City', 'State']
    )
  })

  it('generates parseable CSV with special characters', () => {
    const csv = generateCsv(MOCK_EXPENSE_EXTRACTION, {})
    // Should handle dollar signs, commas in amounts
    expect(csv).toContain('"$1,250.00"')
  })
})
