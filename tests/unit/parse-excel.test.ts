import { describe, it, expect } from 'vitest'
import * as XLSX from 'xlsx'
import { parseExcelFromArrayBuffer } from '@/lib/files/parse-excel'

function createTestExcel(data: string[][]): ArrayBuffer {
  const workbook = XLSX.utils.book_new()
  const worksheet = XLSX.utils.aoa_to_sheet(data)
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1')
  const buffer = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' })
  return buffer as ArrayBuffer
}

describe('parseExcelFromArrayBuffer', () => {
  it('parses a simple Excel file to CSV', () => {
    const data = [
      ['Name', 'Age', 'City'],
      ['Alice', '30', 'Portland'],
      ['Bob', '25', 'Seattle'],
    ]
    const buffer = createTestExcel(data)
    const result = parseExcelFromArrayBuffer(buffer, 'test.xlsx')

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
    const result = parseExcelFromArrayBuffer(buffer, 'special.xlsx')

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
    const result = parseExcelFromArrayBuffer(buffer, 'sparse.xlsx')

    expect(result.type).toBe('excel')
    const lines = result.content.trim().split('\n')
    expect(lines).toHaveLength(3)
  })

  it('handles headers-only Excel (example file with no data rows)', () => {
    const data = [['Date', 'Payee', 'Category', 'Amount']]
    const buffer = createTestExcel(data)
    const result = parseExcelFromArrayBuffer(buffer, 'headers-only.xlsx')

    expect(result.content).toContain('Date,Payee,Category,Amount')
  })

  it('handles empty sheet without throwing', () => {
    const workbook = XLSX.utils.book_new()
    const emptySheet = XLSX.utils.aoa_to_sheet([])
    XLSX.utils.book_append_sheet(workbook, emptySheet, 'Empty')
    const buffer = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer

    const result = parseExcelFromArrayBuffer(buffer, 'empty.xlsx')
    expect(result.type).toBe('excel')
  })
})
