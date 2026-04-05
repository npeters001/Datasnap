'use client'

import { useEffect, useCallback, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { useConvertStore } from '@/store/convert-store'
import type { ExtractionResult } from '@/types/conversion'
import { ProcessingScreen } from '@/components/processing/processing-screen'
import { ConfirmationTable } from '@/components/confirm/confirmation-table'
import { SourcePanel } from '@/components/confirm/source-panel'
import { StatusBar } from '@/components/confirm/status-bar'
import { DownloadButton } from '@/components/confirm/download-button'

export default function ConvertPage() {
  const router = useRouter()
  const {
    step,
    sourceFile,
    exampleFile,
    sourcePreviewUrl,
    jobId,
    result,
    editedCells,
    error,
    startProcessing,
    setResult,
    setError,
    editCell,
    reset,
  } = useConvertStore()

  const [apiComplete, setApiComplete] = useState(false)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const [selectedCell, setSelectedCell] = useState<{ row: number; col: string } | null>(null)

  // Redirect if no files
  useEffect(() => {
    if (!sourceFile || !exampleFile) {
      router.push('/')
    }
  }, [sourceFile, exampleFile, router])

  // Start conversion on mount
  useEffect(() => {
    if (!sourceFile || !exampleFile || step !== 'upload') return

    async function startConversion() {
      const formData = new FormData()
      formData.append('source', sourceFile!)
      formData.append('example', exampleFile!)

      try {
        const res = await fetch('/api/convert', { method: 'POST', body: formData })
        if (!res.ok) throw new Error('Upload failed')

        const data = await res.json() as { jobId: string }
        const id = data.jobId
        startProcessing(id)
      } catch {
        setError('Failed to start conversion. Please try again.')
      }
    }

    startConversion()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Poll for results
  useEffect(() => {
    if (!jobId || step !== 'processing') return

    pollRef.current = setInterval(async () => {
      try {
        const res = await fetch(`/api/convert/${jobId}`)
        if (!res.ok) return

        const data = await res.json() as { status: string; data?: ExtractionResult; error?: string }

        if (data.status === 'complete' && data.data) {
          setApiComplete(true)
          // Store result but don't transition yet — let animation finish
          useConvertStore.setState({ result: data.data })
          if (pollRef.current) clearInterval(pollRef.current)
        } else if (data.status === 'error') {
          setError(data.error || 'Conversion failed')
          if (pollRef.current) clearInterval(pollRef.current)
        }
      } catch {
        // Silently retry on next poll
      }
    }, 1000)

    return () => {
      if (pollRef.current) clearInterval(pollRef.current)
    }
  }, [jobId, step, setResult, setError])

  // Handle animation complete -> transition to confirm
  const handleProcessingComplete = useCallback(() => {
    const state = useConvertStore.getState()
    if (state.result) {
      useConvertStore.setState({ step: 'confirm' })
    }
  }, [])

  const handleRetry = useCallback(() => {
    setApiComplete(false)
    reset()
    router.push('/')
  }, [reset, router])

  const handleRunAnother = useCallback(() => {
    reset()
    router.push('/')
  }, [reset, router])

  const handleSelectCell = useCallback((row: number, col: string) => {
    setSelectedCell({ row, col })
  }, [])

  // Get source region for selected cell
  const selectedSourceRegion = selectedCell && result
    ? result.rows[selectedCell.row]?.[selectedCell.col]?.sourceRegion ?? null
    : null

  const selectedConfidence = selectedCell && result
    ? result.rows[selectedCell.row]?.[selectedCell.col]?.confidence ?? null
    : null

  if (!sourceFile || !exampleFile) return null

  return (
    <>
      <AnimatePresence mode="wait">
        {step === 'processing' && (
          <ProcessingScreen
            key="processing"
            onComplete={handleProcessingComplete}
            apiComplete={apiComplete}
            error={error}
            onRetry={handleRetry}
          />
        )}
      </AnimatePresence>

      {(step === 'confirm' || step === 'complete') && result && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="h-screen flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-white">
            <div className="flex items-center gap-3">
              <button
                onClick={handleRunAnother}
                className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
              >
                ← Back
              </button>
              <span className="text-sm font-semibold text-gray-900">DataSnap</span>
            </div>
            <StatusBar result={result} editedCells={editedCells} />
          </div>

          {/* Main content */}
          <div className="flex-1 flex overflow-hidden">
            {/* Source panel */}
            <div className="w-2/5 hidden md:block">
              <SourcePanel
                sourcePreviewUrl={sourcePreviewUrl}
                sourceFileName={sourceFile.name}
                selectedSourceRegion={selectedSourceRegion}
                selectedConfidence={selectedConfidence}
              />
            </div>

            {/* Output panel */}
            <div className="flex-1 flex flex-col">
              <div className="px-4 py-3 border-b border-gray-200 bg-white">
                <p className="text-sm text-gray-600">
                  Looks like {result.rows.length} row{result.rows.length !== 1 ? 's' : ''} of clean data.{' '}
                  <span className="text-gray-400">
                    Check anything underlined — it&apos;s just to be sure.
                  </span>
                </p>
              </div>

              <div className="flex-1 overflow-hidden">
                <ConfirmationTable
                  result={result}
                  editedCells={editedCells}
                  onEditCell={editCell}
                  onSelectCell={handleSelectCell}
                  selectedCell={selectedCell}
                />
              </div>
            </div>
          </div>

          {/* Footer with download */}
          <div className="flex items-center justify-center gap-4 px-4 py-4 border-t border-gray-200 bg-white">
            <DownloadButton
              result={result}
              editedCells={editedCells}
              onRunAnother={handleRunAnother}
            />
          </div>
        </motion.div>
      )}
    </>
  )
}
