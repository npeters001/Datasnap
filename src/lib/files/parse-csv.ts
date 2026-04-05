import Papa from 'papaparse'
import type { ParsedFile } from '@/types/conversion'

export async function parseCsv(file: File): Promise<ParsedFile> {
  const text = await file.text()
  // Validate it parses as CSV
  const result = Papa.parse(text, { header: false, preview: 5 })
  if (result.errors.length > 0 && result.data.length === 0) {
    throw new Error('Could not parse CSV file')
  }
  return {
    type: 'csv',
    content: text,
    filename: file.name,
  }
}

export function parseCsvFromBuffer(buffer: Buffer, filename: string): ParsedFile {
  const text = buffer.toString('utf-8')
  return {
    type: 'csv',
    content: text,
    filename,
  }
}
