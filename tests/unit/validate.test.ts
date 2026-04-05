import { describe, it, expect } from 'vitest'
import { validateSourceFile, validateExampleFile } from '@/lib/files/validate'

function makeFile(name: string, size: number = 1024): File {
  const buffer = new ArrayBuffer(size)
  return new File([buffer], name, { type: 'application/octet-stream' })
}

describe('validateSourceFile', () => {
  it('accepts valid image files', () => {
    expect(validateSourceFile(makeFile('photo.jpg'))).toEqual({ valid: true })
    expect(validateSourceFile(makeFile('scan.png'))).toEqual({ valid: true })
    expect(validateSourceFile(makeFile('doc.jpeg'))).toEqual({ valid: true })
  })

  it('accepts valid PDF files', () => {
    expect(validateSourceFile(makeFile('report.pdf'))).toEqual({ valid: true })
  })

  it('accepts valid CSV files', () => {
    expect(validateSourceFile(makeFile('data.csv'))).toEqual({ valid: true })
  })

  it('accepts valid Excel files', () => {
    expect(validateSourceFile(makeFile('sheet.xlsx'))).toEqual({ valid: true })
    expect(validateSourceFile(makeFile('legacy.xls'))).toEqual({ valid: true })
  })

  it('accepts text files', () => {
    expect(validateSourceFile(makeFile('notes.txt'))).toEqual({ valid: true })
  })

  it('rejects unsupported file types', () => {
    const result = validateSourceFile(makeFile('script.js'))
    expect(result.valid).toBe(false)
    if (!result.valid) {
      expect(result.message).toContain('photo, PDF, spreadsheet, or CSV')
    }
  })

  it('rejects files with no extension', () => {
    const result = validateSourceFile(makeFile('noextension'))
    expect(result.valid).toBe(false)
  })

  it('rejects files over 20MB', () => {
    const bigFile = makeFile('big.csv', 21 * 1024 * 1024)
    const result = validateSourceFile(bigFile)
    expect(result.valid).toBe(false)
    if (!result.valid) {
      expect(result.message).toContain('too large')
    }
  })

  it('accepts files at exactly 20MB', () => {
    const exactFile = makeFile('exact.csv', 20 * 1024 * 1024)
    expect(validateSourceFile(exactFile)).toEqual({ valid: true })
  })

  it('handles case-insensitive extensions', () => {
    expect(validateSourceFile(makeFile('photo.JPG'))).toEqual({ valid: true })
    expect(validateSourceFile(makeFile('data.CSV'))).toEqual({ valid: true })
    expect(validateSourceFile(makeFile('doc.Pdf'))).toEqual({ valid: true })
  })
})

describe('validateExampleFile', () => {
  it('accepts CSV files', () => {
    expect(validateExampleFile(makeFile('example.csv'))).toEqual({ valid: true })
  })

  it('accepts Excel files', () => {
    expect(validateExampleFile(makeFile('example.xlsx'))).toEqual({ valid: true })
    expect(validateExampleFile(makeFile('example.xls'))).toEqual({ valid: true })
  })

  it('rejects image files', () => {
    const result = validateExampleFile(makeFile('photo.jpg'))
    expect(result.valid).toBe(false)
    if (!result.valid) {
      expect(result.message).toContain('.csv or .xlsx')
    }
  })

  it('rejects PDF files', () => {
    const result = validateExampleFile(makeFile('doc.pdf'))
    expect(result.valid).toBe(false)
  })

  it('rejects text files', () => {
    const result = validateExampleFile(makeFile('notes.txt'))
    expect(result.valid).toBe(false)
  })

  it('rejects files over 20MB', () => {
    const bigFile = makeFile('big.csv', 21 * 1024 * 1024)
    const result = validateExampleFile(bigFile)
    expect(result.valid).toBe(false)
    if (!result.valid) {
      expect(result.message).toContain('too large')
    }
  })
})
