'use client'

import { useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { ConfidenceCell } from './confidence-cell'
import type { ExtractionResult } from '@/types/conversion'

interface ConfirmationTableProps {
  result: ExtractionResult
  editedCells: Record<string, string>
  onEditCell: (rowIndex: number, colName: string, value: string) => void
  onSelectCell: (rowIndex: number, colName: string) => void
  selectedCell: { row: number; col: string } | null
}

export function ConfirmationTable({
  result,
  editedCells,
  onEditCell,
  onSelectCell,
  selectedCell,
}: ConfirmationTableProps) {
  // Build list of flagged cells for keyboard navigation
  const flaggedCells = useMemo(() => {
    const cells: { row: number; col: string }[] = []
    result.rows.forEach((row, rowIndex) => {
      result.columns.forEach((col) => {
        const editKey = `${rowIndex}:${col}`
        if (editKey in editedCells) return
        const conf = row[col]?.confidence
        if (conf === 'MEDIUM' || conf === 'LOW' || conf === 'EMPTY') {
          cells.push({ row: rowIndex, col })
        }
      })
    })
    return cells
  }, [result, editedCells])

  // Keyboard navigation
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Tab' && flaggedCells.length > 0) {
        e.preventDefault()
        const currentIdx = selectedCell
          ? flaggedCells.findIndex(
              (c) => c.row === selectedCell.row && c.col === selectedCell.col
            )
          : -1

        let nextIdx: number
        if (e.shiftKey) {
          nextIdx = currentIdx <= 0 ? flaggedCells.length - 1 : currentIdx - 1
        } else {
          nextIdx = currentIdx >= flaggedCells.length - 1 ? 0 : currentIdx + 1
        }

        const next = flaggedCells[nextIdx]
        if (next) onSelectCell(next.row, next.col)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [flaggedCells, selectedCell, onSelectCell])

  return (
    <div className="overflow-auto table-scroll max-h-[calc(100vh-200px)]">
      <table className="w-full border-collapse text-left">
        <thead className="sticky top-0 z-10">
          <tr>
            <th className="bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider border border-gray-200 w-10">
              #
            </th>
            {result.columns.map((col) => (
              <th
                key={col}
                className="bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider border border-gray-200 whitespace-nowrap"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {result.rows.map((row, rowIndex) => (
            <motion.tr
              key={rowIndex}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: Math.min(rowIndex * 0.02, 0.5) }}
            >
              <td className="px-3 py-2 text-xs text-gray-400 border border-gray-200 bg-gray-50 text-center">
                {rowIndex + 1}
              </td>
              {result.columns.map((col) => {
                const cell = row[col]
                const editKey = `${rowIndex}:${col}`
                const isEdited = editKey in editedCells
                const displayValue = isEdited ? editedCells[editKey] : (cell?.value ?? '')
                const isSelected =
                  selectedCell?.row === rowIndex && selectedCell?.col === col

                return (
                  <ConfidenceCell
                    key={col}
                    value={displayValue}
                    confidence={cell?.confidence ?? 'EMPTY'}
                    isEdited={isEdited}
                    isSelected={isSelected}
                    sourceRegion={cell?.sourceRegion}
                    onSelect={() => onSelectCell(rowIndex, col)}
                    onEdit={(newValue) => onEditCell(rowIndex, col, newValue)}
                  />
                )
              })}
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
