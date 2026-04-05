'use client'

import { useCallback, useState } from 'react'
import { useDropzone, type Accept } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'

interface DropZoneProps {
  label: string
  subtext: string
  helperText?: string
  accept: Accept
  icon: 'document' | 'table'
  file: File | null
  onFileSelect: (file: File) => void
  onFileRemove: () => void
  validate: (file: File) => { valid: true } | { valid: false; message: string }
}

export function DropZone({
  label,
  subtext,
  helperText,
  accept,
  icon,
  file,
  onFileSelect,
  onFileRemove,
  validate,
}: DropZoneProps) {
  const [error, setError] = useState<string | null>(null)
  const [shake, setShake] = useState(false)

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      setError(null)
      const f = acceptedFiles[0]
      if (!f) return

      const result = validate(f)
      if (!result.valid) {
        setError(result.message)
        setShake(true)
        setTimeout(() => setShake(false), 500)
        return
      }

      onFileSelect(f)
    },
    [validate, onFileSelect]
  )

  const onDropRejected = useCallback(() => {
    setError(icon === 'document' ? 'Try a photo, PDF, spreadsheet, or CSV' : 'Try a .csv or .xlsx for this one')
    setShake(true)
    setTimeout(() => setShake(false), 500)
  }, [icon])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDropRejected,
    accept,
    multiple: false,
    maxSize: 20 * 1024 * 1024,
  })

  const rootProps = getRootProps()

  return (
    <div className="flex flex-col gap-2">
      <motion.div
        animate={shake ? { x: [0, -8, 8, -8, 8, 0] } : {}}
        transition={shake ? { duration: 0.4 } : {}}
      >
        <div
          {...rootProps}
          className={`
            relative flex flex-col items-center justify-center gap-3
            rounded-xl border-2 border-dashed p-8 cursor-pointer
            transition-colors duration-150 min-h-[220px]
            ${
              file
                ? 'border-emerald-400 bg-emerald-50/50'
                : isDragActive
                ? 'border-blue-500 bg-blue-50/50 scale-[1.02]'
                : 'border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50/50'
            }
          `}
        >
          <input {...getInputProps()} />

        <AnimatePresence mode="wait">
          {file ? (
            <motion.div
              key="uploaded"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col items-center gap-2 text-center"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100">
                <CheckIcon />
              </div>
              <p className="text-sm font-medium text-gray-900 truncate max-w-[200px]">
                {file.name}
              </p>
              <p className="text-xs text-gray-500">
                {formatFileSize(file.size)}
              </p>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onFileRemove()
                  setError(null)
                }}
                className="mt-1 text-xs text-gray-400 hover:text-red-500 transition-colors"
              >
                Remove
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-3 text-center"
            >
              <motion.div
                animate={isDragActive ? { scale: 1.1 } : { scale: 1 }}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100"
              >
                {icon === 'document' ? <DocumentIcon /> : <TableIcon />}
              </motion.div>
              <div>
                <p className="text-sm font-medium text-gray-700">
                  {isDragActive ? 'Drop it!' : label}
                </p>
                <p className="mt-1 text-xs text-gray-500">{subtext}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        </div>
      </motion.div>

      {/* Error message */}
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="text-xs text-red-500 text-center"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Helper text */}
      {helperText && !error && !file && (
        <p className="text-xs text-gray-400 text-center">{helperText}</p>
      )}
    </div>
  )
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function DocumentIcon() {
  return (
    <svg className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
    </svg>
  )
}

function TableIcon() {
  return (
    <svg className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 01-1.125-1.125M3.375 19.5h7.5c.621 0 1.125-.504 1.125-1.125m-9.75 0V5.625m0 12.75v-1.5c0-.621.504-1.125 1.125-1.125m18.375 2.625V5.625m0 12.75c0 .621-.504 1.125-1.125 1.125m1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125m0 3.75h-7.5A1.125 1.125 0 0112 18.375m9.75-12.75c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125m19.5 0v1.5c0 .621-.504 1.125-1.125 1.125M2.25 5.625v1.5c0 .621.504 1.125 1.125 1.125m0 0h17.25m-17.25 0h7.5c.621 0 1.125.504 1.125 1.125M3.375 8.25c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125m17.25-3.75h-7.5c-.621 0-1.125.504-1.125 1.125m8.625-1.125c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-17.25 0h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125M12 10.875v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 10.875c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125M11.25 12h.008v.008h-.008V12zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg className="h-6 w-6 text-emerald-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  )
}
