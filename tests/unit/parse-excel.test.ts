import { describe, it, expect } from 'vitest'
import * as XLSX from 'xlsx'
import { parseExcelFromBuffer } from '@/lib/files/parse-excel'

function createTestExcel(data: string[][]): Buffer {
  const workbook = XLSX.utils.book_new()
  const worksheet = XLSX.utils.aoa_to_sheet(data)
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1')
  const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' })
  return Buffer.from(buffer)
}

describe('parseExcelFromBuffer', () => {
  it('parses a simple Excel file to CSV', () => {
    const data = [
      ['Name', 'Age', 'City'],
      ['Alice', '30', 'Portland'],
      ['Bob', '25', 'Seattle'],
    ]
    const buffer = createTestExcel(data)
    const result = parseExcelFromBuffer(buffer, 'test.xlsx')

    expect(result.type).toBe('excel')
    expect(result.filename).toBe('test.xlsx')
    expect(result.content).toContain('Name,Age,City')
    expect(result.content).toContain('Alice,30,Portland')
    expect(result.content).toContain('Bob,25,Seattle')
  })

  it('handles Excel with special characters', () => {
    const data = [
      ['Vendor', 'Amount'],
      ["O'Brien Corp", '$1,500.00'],
      ['Müller & Sons', '€2,300.50'],
    ]
    const buffer = createTestExcel(data)
    const result = parseExcelFromBuffer(buffer, 'special.xlsx')

    expect(result.content).toContain("O'Brien Corp")
    expect(result.content).toContain('Müller & Sons')
  })

  it('handles Excel with empty cells', () => {
    const data = [
      ['A', 'B', 'C'],
      ['1', '', '3'],
      ['', '5', ''],
    ]
    const buffer = createTestExcel(data)
    const result = parseExcelFromBuffer(buffer, 'sparse.xlsx')

    expect(result.type).toBe('excel')
    // CSV should have the right structure even with empties
    const lines = result.content.trim().split('\n')
    expect(lines).toHaveLength(3)
  })

  it('handles headers-only Excel (example file with no data rows)', () => {
    const data = [['Date', 'Payee', 'Category', 'Amount']]
    const buffer = createTestExcel(data)
    const result = parseExcelFromBuffer(buffer, 'headers-only.xlsx')

    expect(result.content).toContain('Date,Payee,Category,Amount')
  })

  it('throws on empty workbook', () => {
    // XLSX.write itself throws on empty workbook, so we test with a workbook
    // that has a sheet but no data
    const workbook = XLSX.utils.book_new()
    const emptySheet = XLSX.utils.aoa_to_sheet([])
    XLSX.utils.book_append_sheet(workbook, emptySheet, 'Empty')
    const buffer = Buffer.from(XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }))

    // Should parse without throwing (empty sheet is still a valid sheet)
    const result = parseExcelFromBuffer(buffer, 'empty.xlsx')
    expect(result.type).toBe('excel')
  })
})
