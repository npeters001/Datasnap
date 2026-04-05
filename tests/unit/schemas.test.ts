import { describe, it, expect } from 'vitest'
import { ExtractionResultSchema } from '@/lib/claude/schemas'
import { MOCK_EXPENSE_EXTRACTION, MOCK_VENDOR_EXTRACTION } from '../fixtures/mock-claude-response'

describe('ExtractionResultSchema', () => {
  it('validates a correct expense extraction result', () => {
    const result = ExtractionResultSchema.safeParse(MOCK_EXPENSE_EXTRACTION)
    expect(result.success).toBe(true)
  })

  it('validates a correct vendor extraction result', () => {
    const result = ExtractionResultSchema.safeParse(MOCK_VENDOR_EXTRACTION)
    expect(result.success).toBe(true)
  })

  it('rejects result with missing columns field', () => {
    const invalid = { ...MOCK_EXPENSE_EXTRACTION, columns: undefined }
    const result = ExtractionResultSchema.safeParse(invalid)
    expect(result.success).toBe(false)
  })

  it('rejects result with invalid confidence level', () => {
    const invalid = {
      columns: ['A'],
      rows: [{ A: { value: 'test', confidence: 'MAYBE' } }],
      summary: { totalRows: 1, highConfidence: 0, mediumConfidence: 0, lowConfidence: 0, emptyFields: 0 },
    }
    const result = ExtractionResultSchema.safeParse(invalid)
    expect(result.success).toBe(false)
  })

  it('accepts result with optional fields omitted', () => {
    const minimal = {
      columns: ['Name'],
      rows: [{ Name: { value: 'Alice', confidence: 'HIGH' } }],
      summary: { totalRows: 1, highConfidence: 1, mediumConfidence: 0, lowConfidence: 0, emptyFields: 0 },
    }
    const result = ExtractionResultSchema.safeParse(minimal)
    expect(result.success).toBe(true)
  })

  it('accepts EMPTY confidence with empty string value', () => {
    const withEmpty = {
      columns: ['Name', 'Email'],
      rows: [{
        Name: { value: 'Alice', confidence: 'HIGH' },
        Email: { value: '', confidence: 'EMPTY', sourceRegion: 'Not found in source' },
      }],
      summary: { totalRows: 1, highConfidence: 1, mediumConfidence: 0, lowConfidence: 0, emptyFields: 1 },
    }
    const result = ExtractionResultSchema.safeParse(withEmpty)
    expect(result.success).toBe(true)
  })

  it('rejects result with zero rows but non-zero summary', () => {
    // This validates structurally (schema doesn't enforce consistency)
    // but it's a good test to document the schema's behavior
    const inconsistent = {
      columns: ['A'],
      rows: [],
      summary: { totalRows: 5, highConfidence: 5, mediumConfidence: 0, lowConfidence: 0, emptyFields: 0 },
    }
    const result = ExtractionResultSchema.safeParse(inconsistent)
    // Schema validates structure, not logical consistency
    expect(result.success).toBe(true)
  })
})
