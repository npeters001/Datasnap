import { describe, it, expect, vi, beforeEach } from 'vitest'
import fs from 'fs'
import path from 'path'
import { parseCsvFromBuffer } from '@/lib/files/parse-csv'
import { ExtractionResultSchema } from '@/lib/claude/schemas'
import { MOCK_EXPENSE_EXTRACTION, MOCK_VENDOR_EXTRACTION } from '../fixtures/mock-claude-response'
import { generateCsv } from '@/lib/utils/csv-export'
import Papa from 'papaparse'

// Shared mock function
const mockCreate = vi.fn()

// Mock the Anthropic client — must return the SAME mock fn every call
vi.mock('@/lib/claude/client', () => ({
  getAnthropicClient: () => ({
    messages: {
      create: mockCreate,
    },
  }),
}))

import { extractData } from '@/lib/claude/extract'

function makeMockResponse(extraction: typeof MOCK_EXPENSE_EXTRACTION) {
  return {
    id: 'msg_test',
    type: 'message',
    role: 'assistant',
    model: 'claude-sonnet-4-20250514',
    content: [
      {
        type: 'tool_use',
        id: 'toolu_test',
        name: 'extraction_result',
        input: extraction,
      },
    ],
    stop_reason: 'tool_use',
    usage: { input_tokens: 100, output_tokens: 200 },
  }
}

describe('Full extraction pipeline (mocked Claude)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('expense report: source CSV -> Claude -> output CSV matches QuickBooks format', async () => {
    mockCreate.mockResolvedValue(makeMockResponse(MOCK_EXPENSE_EXTRACTION))

    // Step 1: Parse source file
    const sourcePath = path.join(__dirname, '../fixtures/source-expense-report.csv')
    const sourceBuffer = fs.readFileSync(sourcePath)
    const parsedSource = parseCsvFromBuffer(sourceBuffer, 'expense-report.csv')

    // Step 2: Read example file
    const examplePath = path.join(__dirname, '../fixtures/example-quickbooks-expense.csv')
    const exampleCsv = fs.readFileSync(examplePath, 'utf-8')

    // Step 3: Call extraction (mocked)
    const result = await extractData(parsedSource, exampleCsv)

    // Step 4: Validate the result
    expect(ExtractionResultSchema.safeParse(result).success).toBe(true)
    expect(result.columns).toEqual(['Date', 'Payee', 'Category', 'Amount', 'Department', 'Notes', 'Has Receipt'])
    expect(result.rows).toHaveLength(5)
    expect(result.summary.totalRows).toBe(5)

    // Step 5: Generate CSV and verify it's valid
    const csv = generateCsv(result, {})
    const parsed = Papa.parse(csv, { header: true })
    expect(parsed.errors).toHaveLength(0)
    expect(parsed.data).toHaveLength(5)

    // Step 6: Verify specific data transformations
    const rows = parsed.data as Record<string, string>[]

    // Date format was transformed from "3/14/2024" to "2024-03-14"
    expect(rows[0].Date).toBe('2024-03-14')

    // "Y" was expanded to "Yes"
    expect(rows[0]['Has Receipt']).toBe('Yes')

    // Employee names are preserved
    expect(rows[0].Payee).toBe('John Smith')
    expect(rows[2].Payee).toBe('Sarah Johnson')
  })

  it('vendor list: messy CSV -> Claude -> clean vendor CSV', async () => {
    mockCreate.mockResolvedValue(makeMockResponse(MOCK_VENDOR_EXTRACTION))

    const sourcePath = path.join(__dirname, '../fixtures/source-messy-vendors.csv')
    const sourceBuffer = fs.readFileSync(sourcePath)
    const parsedSource = parseCsvFromBuffer(sourceBuffer, 'vendors.csv')

    const examplePath = path.join(__dirname, '../fixtures/example-clean-vendors.csv')
    const exampleCsv = fs.readFileSync(examplePath, 'utf-8')

    const result = await extractData(parsedSource, exampleCsv)

    // Verify structural correctness
    expect(result.columns).toEqual(['Vendor ID', 'Vendor Name', 'Contact Name', 'Phone', 'Email', 'City', 'State'])
    expect(result.rows).toHaveLength(3)

    // Generate CSV
    const csv = generateCsv(result, {})
    const parsed = Papa.parse(csv, { header: true })
    const rows = parsed.data as Record<string, string>[]

    // Verify data cleaning happened:
    // "JANE WILSON" was normalized to "Jane Wilson"
    expect(rows[1]['Contact Name']).toBe('Jane Wilson')

    // "555.234.5678" was reformatted to "(555) 234-5678"
    expect(rows[1].Phone).toBe('(555) 234-5678')

    // "Portland, OR" was split into City="Portland", State="OR"
    expect(rows[0].City).toBe('Portland')
    expect(rows[0].State).toBe('OR')

    // Empty contact name is handled
    expect(rows[2]['Contact Name']).toBe('')

    // Verify confidence indicators
    expect(result.rows[2]['Contact Name']?.confidence).toBe('EMPTY')
    expect(result.rows[1]['Contact Name']?.confidence).toBe('MEDIUM')
  })

  it('verifies Claude was called with correct structure', async () => {
    mockCreate.mockResolvedValue(makeMockResponse(MOCK_EXPENSE_EXTRACTION))

    const parsedSource = parseCsvFromBuffer(Buffer.from('a,b\n1,2'), 'test.csv')
    await extractData(parsedSource, 'Header1,Header2\nval1,val2')

    // Verify the Claude API was called
    expect(mockCreate).toHaveBeenCalledOnce()

    const callArgs = mockCreate.mock.calls[0][0]

    // Should use tool_use pattern for structured output
    expect(callArgs.tools).toHaveLength(1)
    expect(callArgs.tools[0].name).toBe('extraction_result')
    expect(callArgs.tool_choice).toEqual({ type: 'tool', name: 'extraction_result' })

    // Should use the right model
    expect(callArgs.model).toBe('claude-sonnet-4-20250514')

    // System prompt should be set
    expect(callArgs.system).toBeTruthy()
  })

  it('handles user edits flowing through to final CSV', async () => {
    // This tests the full pipeline: extraction result -> user edits -> final CSV
    const result = MOCK_VENDOR_EXTRACTION

    // Simulate user edits
    const edits: Record<string, string> = {
      '2:Contact Name': 'Manual Entry', // User fills in empty contact
      '1:Phone': '(555) 234-9999',      // User corrects a phone number
    }

    const csv = generateCsv(result, edits)
    const parsed = Papa.parse(csv, { header: true })
    const rows = parsed.data as Record<string, string>[]

    // Edited values should appear
    expect(rows[2]['Contact Name']).toBe('Manual Entry')
    expect(rows[1].Phone).toBe('(555) 234-9999')

    // Non-edited values should be preserved
    expect(rows[0].Phone).toBe('(555) 123-4567')
    expect(rows[0]['Contact Name']).toBe('Bob Roberts')
  })
})

describe('Confidence distribution analysis', () => {
  it('expense extraction has expected confidence distribution', () => {
    const result = MOCK_EXPENSE_EXTRACTION

    let high = 0, medium = 0, low = 0, empty = 0
    result.rows.forEach((row) => {
      result.columns.forEach((col) => {
        const conf = row[col]?.confidence
        if (conf === 'HIGH') high++
        else if (conf === 'MEDIUM') medium++
        else if (conf === 'LOW') low++
        else if (conf === 'EMPTY') empty++
      })
    })

    // Most cells should be HIGH confidence
    expect(high).toBeGreaterThan(medium + low + empty)

    // Category inference should produce MEDIUM/LOW (not all HIGH)
    expect(medium + low).toBeGreaterThan(0)

    // Summary should roughly match
    expect(result.summary.highConfidence).toBe(high)
    expect(result.summary.mediumConfidence).toBe(medium)
    expect(result.summary.lowConfidence).toBe(low)
  })

  it('vendor extraction correctly identifies EMPTY fields', () => {
    const result = MOCK_VENDOR_EXTRACTION

    const v003ContactConf = result.rows[2]['Contact Name']?.confidence
    expect(v003ContactConf).toBe('EMPTY')
    expect(result.summary.emptyFields).toBeGreaterThan(0)
  })
})
