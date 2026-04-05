import * as XLSX from 'xlsx'
import type { ParsedFile } from '@/types/conversion'

export function parseExcelFromArrayBuffer(
  buffer: ArrayBuffer,
  filename: string
): ParsedFile {
  const workbook = XLSX.read(new Uint8Array(buffer), { type: 'array' })
  const firstSheet = workbook.SheetNames[0]
  if (!firstSheet) throw new Error('Excel file has no sheets')

  const sheet = workbook.Sheets[firstSheet]
  const csv = XLSX.utils.sheet_to_csv(sheet)

  return {
    type: 'excel',
    content: csv,
    filename,
  }
}
