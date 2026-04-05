import { describe, it, expect } from 'vitest'
import fs from 'fs'
import path from 'path'
import { parseCsvFromArrayBuffer, parseCsvFromText } from '@/lib/files/parse-csv'

describe('parseCsvFromArrayBuffer', () => {
  it('parses a standard CSV file', async () => {
    const csvPath = path.join(__dirname, '../fixtures/source-expense-report.csv')
    const buffer = fs.readFileSync(csvPath).buffer as ArrayBuffer
    const result = await parseCsvFromArrayBuffer(buffer, 'expense-report.csv')

    expect(result.type).toBe('csv')
    expect(result.filename).toBe('expense-report.csv')
    expect(result.content).toContain('John Smith')
    expect(result.content).toContain('$87.50')
  })

  it('parses a semicolon-delimited CSV', async () => {
    const csvPath = path.join(__dirname, '../fixtures/source-messy-vendors.csv')
    const buffer = fs.readFileSync(csvPath).buffer as ArrayBuffer
    const result = await parseCsvFromArrayBuffer(buffer, 'vendors.csv')

    expect(result.type).toBe('csv')
    expect(result.content).toContain('Acme Supply Co.')
    expect(result.content).toContain('bob@acmesupply.com')
  })

  it('preserves the full content including headers', async () => {
    const csvPath = path.join(__dirname, '../fixtures/example-quickbooks-expense.csv')
    const buffer = fs.readFileSync(csvPath).buffer as ArrayBuffer
    const result = await parseCsvFromArrayBuffer(buffer, 'example.csv')

    expect(result.content).toContain('Date,Payee,Category,Amount')
    expect(result.content).toContain('Jane Doe')
  })

  it('handles CSV with extra metadata rows (timesheet)', async () => {
    const csvPath = path.join(__dirname, '../fixtures/source-timesheet.csv')
    const buffer = fs.readFileSync(csvPath).buffer as ArrayBuffer
    const result = await parseCsvFromArrayBuffer(buffer, 'timesheet.csv')

    expect(result.type).toBe('csv')
    expect(result.content).toContain('David Park')
    expect(result.content).toContain('Total Hours: 41.5')
  })
})

describe('parseCsvFromText', () => {
  it('wraps text content as a ParsedFile', () => {
    const result = parseCsvFromText('a,b\n1,2', 'test.csv')
    expect(result.type).toBe('csv')
    expect(result.content).toBe('a,b\n1,2')
    expect(result.filename).toBe('test.csv')
  })
})
