'use client'

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import type { ExtractionResult, ConfidenceLevel } from '@/types/conversion'

interface StatusBarProps {
  result: ExtractionResult
  editedCells: Record<string, string>
}

export function StatusBar({ result, editedCells }: StatusBarProps) {
  const counts = useMemo(() => {
    let toCheck = 0
    let errors = 0

    result.rows.forEach((row, rowIndex) => {
      result.columns.forEach((col) => {
        const editKey = `${rowIndex}:${col}`
        if (editKey in editedCells) return // edited cells are resolved

        const cell = row[col]
        if (!cell) return
        const conf: ConfidenceLevel = cell.confidence
        if (conf === 'LOW' || conf === 'MEDIUM') toCheck++
        if (conf === 'EMPTY') errors++
      })
    })

    return { totalRows: result.rows.length, toCheck, errors }
  }, [result, editedCells])

  const statusColor =
    counts.errors > 0
      ? 'text-red-500'
      : counts.toCheck > 0
      ? 'text-amber-500'
      : 'text-emerald-500'

  const statusText =
    counts.errors === 0 && counts.toCheck === 0
      ? 'Ready to download'
      : counts.errors > 0
      ? `${counts.errors} error${counts.errors !== 1 ? 's' : ''}`
      : ''

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex items-center gap-2 text-sm"
    >
      <span className="text-gray-600">
        {counts.totalRows} row{counts.totalRows !== 1 ? 's' : ''}
      </span>
      {counts.toCheck > 0 && (
        <>
          <span className="text-gray-300">&middot;</span>
          <span className="text-amber-500">
            {counts.toCheck} to check
          </span>
        </>
      )}
      {statusText && (
        <>
          <span className="text-gray-300">&middot;</span>
          <span className={statusColor}>{statusText}</span>
        </>
      )}
      {counts.errors === 0 && counts.toCheck === 0 && (
        <>
          <span className="text-gray-300">&middot;</span>
          <span className="text-emerald-500">Ready to download ✓</span>
        </>
      )}
    </motion.div>
  )
}
