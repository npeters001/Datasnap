'use client'

import { useState, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { ExtractionResult, ConfidenceLevel } from '@/types/conversion'
import { generateCsv } from '@/lib/utils/csv-export'

interface DownloadButtonProps {
  result: ExtractionResult
  editedCells: Record<string, string>
  onRunAnother: () => void
}

export function DownloadButton({ result, editedCells, onRunAnother }: DownloadButtonProps) {
  const [downloaded, setDownloaded] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)

  const { hasErrors, errorCount, warningCount } = useMemo(() => {
    let errors = 0
    let warnings = 0
    result.rows.forEach((row, rowIndex) => {
      result.columns.forEach((col) => {
        const editKey = `${rowIndex}:${col}`
        if (editKey in editedCells) return
        const conf: ConfidenceLevel = row[col]?.confidence ?? 'EMPTY'
        if (conf === 'EMPTY') errors++
        if (conf === 'LOW' || conf === 'MEDIUM') warnings++
      })
    })
    return { hasErrors: errors > 0, errorCount: errors, warningCount: warnings }
  }, [result, editedCells])

  const handleDownload = useCallback(() => {
    const csv = generateCsv(result, editedCells)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'datasnap-export.csv'
    link.click()
    URL.revokeObjectURL(url)

    if (!hasErrors) {
      setShowConfetti(true)
      setTimeout(() => setShowConfetti(false), 2000)
    }
    setDownloaded(true)
  }, [result, editedCells, hasErrors])

  const estimatedMinutesSaved = Math.max(1, Math.round(result.rows.length * 0.3))

  if (downloaded) {
    return (
      <div className="flex flex-col items-center gap-3">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm text-gray-600"
        >
          Saved to Downloads. You just saved about {estimatedMinutesSaved} minute{estimatedMinutesSaved !== 1 ? 's' : ''}.
        </motion.p>
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          onClick={onRunAnother}
          className="px-6 py-2.5 rounded-lg bg-gray-100 text-gray-700 text-sm font-medium hover:bg-gray-200 transition-colors"
        >
          Got another one? Drop it here ↻
        </motion.button>
      </div>
    )
  }

  const buttonText = hasErrors
    ? `Fix ${errorCount} error${errorCount !== 1 ? 's' : ''} first`
    : warningCount > 0
    ? `Download CSV (${warningCount} thing${warningCount !== 1 ? 's' : ''} to check)`
    : 'Download CSV ✓'

  const buttonColor = hasErrors
    ? 'bg-amber-500 hover:bg-amber-600'
    : warningCount > 0
    ? 'bg-blue-600 hover:bg-blue-700'
    : 'bg-emerald-600 hover:bg-emerald-700'

  return (
    <div className="relative">
      <motion.button
        onClick={handleDownload}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        className={`px-8 py-3 rounded-xl text-white text-sm font-semibold shadow-lg transition-colors ${buttonColor}`}
      >
        {buttonText}
      </motion.button>

      {/* Confetti */}
      <AnimatePresence>
        {showConfetti && (
          <div className="absolute -top-8 left-1/2 -translate-x-1/2 pointer-events-none">
            {Array.from({ length: 20 }).map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1.5 h-1.5 rounded-full"
                style={{
                  backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'][i % 5],
                }}
                initial={{
                  opacity: 1,
                  x: 0,
                  y: 0,
                }}
                animate={{
                  opacity: 0,
                  x: (Math.random() - 0.5) * 120,
                  y: -(Math.random() * 80 + 20),
                }}
                transition={{
                  duration: 0.8 + Math.random() * 0.4,
                  ease: 'easeOut',
                }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
