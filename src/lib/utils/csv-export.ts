import Papa from 'papaparse'
import type { ExtractionResult } from '@/types/conversion'

export function generateCsv(
  result: ExtractionResult,
  editedCells: Record<string, string>
): string {
  const rows = result.rows.map((row, rowIndex) => {
    const csvRow: Record<string, string> = {}
    for (const col of result.columns) {
      const editKey = `${rowIndex}:${col}`
      csvRow[col] = editedCells[editKey] ?? row[col]?.value ?? ''
    }
    return csvRow
  })

  return Papa.unparse(rows, {
    columns: result.columns,
  })
}
