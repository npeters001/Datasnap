import { describe, it, expect } from 'vitest'
import fs from 'fs'
import path from 'path'
import { parseCsvFromBuffer } from '@/lib/files/parse-csv'

describe('parseCsvFromBuffer', () => {
  it('parses a standard CSV file', () => {
    const csvPath = path.join(__dirname, '../fixtures/source-expense-report.csv')
    const buffer = fs.readFileSync(csvPath)
    const result = parseCsvFromBuffer(buffer, 'expense-report.csv')

    expect(result.type).toBe('csv')
    expect(result.filename).toBe('expense-report.csv')
    expect(result.content).toContain('John Smith')
    expect(result.content).toContain('$87.50')
  })

  it('parses a semicolon-delimited CSV', () => {
    const csvPath = path.join(__dirname, '../fixtures/source-messy-vendors.csv')
    const buffer = fs.readFileSync(csvPath)
    const result = parseCsvFromBuffer(buffer, 'vendors.csv')

    expect(result.type).toBe('csv')
    expect(result.content).toContain('Acme Supply Co.')
    expect(result.content).toContain('bob@acmesupply.com')
  })

  it('preserves the full content including headers', () => {
    const csvPath = path.join(__dirname, '../fixtures/example-quickbooks-expense.csv')
    const buffer = fs.readFileSync(csvPath)
    const result = parseCsvFromBuffer(buffer, 'example.csv')

    expect(result.content).toContain('Date,Payee,Category,Amount')
    expect(result.content).toContain('Jane Doe')
  })

  it('handles CSV with extra metadata rows (timesheet)', () => {
    const csvPath = path.join(__dirname, '../fixtures/source-timesheet.csv')
    const buffer = fs.readFileSync(csvPath)
    const result = parseCsvFromBuffer(buffer, 'timesheet.csv')

    expect(result.type).toBe('csv')
    expect(result.content).toContain('David Park')
    expect(result.content).toContain('Total Hours: 41.5')
  })
})
