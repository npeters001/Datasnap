'use client'

import { motion, AnimatePresence } from 'framer-motion'
import type { ConfidenceLevel } from '@/types/conversion'

interface SourcePanelProps {
  sourcePreviewUrl: string | null
  sourceFileName: string | null
  selectedSourceRegion: string | null
  selectedConfidence: ConfidenceLevel | null
}

export function SourcePanel({
  sourcePreviewUrl,
  sourceFileName,
  selectedSourceRegion,
  selectedConfidence,
}: SourcePanelProps) {
  const highlightColor =
    selectedConfidence === 'LOW'
      ? 'bg-amber-200/50 border-amber-400'
      : selectedConfidence === 'EMPTY'
      ? 'bg-red-200/50 border-red-400'
      : selectedConfidence === 'MEDIUM'
      ? 'bg-yellow-200/50 border-yellow-400'
      : 'bg-blue-200/50 border-blue-400'

  return (
    <div className="h-full flex flex-col bg-gray-50 border-r border-gray-200">
      <div className="px-4 py-3 border-b border-gray-200">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          Source Document
        </h3>
        {sourceFileName && (
          <p className="text-xs text-gray-400 mt-0.5 truncate">{sourceFileName}</p>
        )}
      </div>

      <div className="flex-1 overflow-auto p-4">
        {sourcePreviewUrl ? (
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={sourcePreviewUrl}
              alt="Source document"
              className="w-full rounded-lg shadow-sm"
            />
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400 text-sm">
            <p className="text-center">
              Source document preview
              <br />
              <span className="text-xs">(Image previews shown here)</span>
            </p>
          </div>
        )}

        {/* Source region highlight */}
        <AnimatePresence>
          {selectedSourceRegion && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.2 }}
              className={`mt-4 p-3 rounded-lg border ${highlightColor}`}
            >
              <p className="text-xs font-medium text-gray-600 mb-1">
                Data source:
              </p>
              <p className="text-sm text-gray-800">{selectedSourceRegion}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
