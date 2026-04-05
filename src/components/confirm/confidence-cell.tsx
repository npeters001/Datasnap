'use client'

import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import type { ConfidenceLevel } from '@/types/conversion'

interface ConfidenceCellProps {
  value: string
  confidence: ConfidenceLevel
  isEdited: boolean
  isSelected: boolean
  sourceRegion?: string
  onSelect: () => void
  onEdit: (newValue: string) => void
}

export function ConfidenceCell({
  value,
  confidence,
  isEdited,
  isSelected,
  sourceRegion,
  onSelect,
  onEdit,
}: ConfidenceCellProps) {
  const [editing, setEditing] = useState(false)
  const [editValue, setEditValue] = useState(value)
  const inputRef = useRef<HTMLInputElement>(null)

  const effectiveConfidence = isEdited ? 'HIGH' : confidence

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [editing])

  function startEdit() {
    setEditValue(value)
    setEditing(true)
  }

  function confirmEdit() {
    setEditing(false)
    if (editValue !== value) {
      onEdit(editValue)
    }
  }

  function cancelEdit() {
    setEditing(false)
    setEditValue(value)
  }

  const bgClass =
    effectiveConfidence === 'LOW'
      ? 'bg-amber-50'
      : effectiveConfidence === 'EMPTY'
      ? 'bg-red-50'
      : isSelected
      ? 'bg-blue-50'
      : 'bg-white'

  const borderClass =
    effectiveConfidence === 'LOW'
      ? 'border-amber-200'
      : effectiveConfidence === 'EMPTY'
      ? 'border-red-200'
      : isSelected
      ? 'border-blue-300'
      : 'border-gray-200'

  return (
    <td
      className={`relative px-3 py-2 text-sm border ${borderClass} ${bgClass} cursor-pointer transition-colors duration-100 max-w-[200px]`}
      onClick={() => {
        if (!editing) onSelect()
      }}
      onDoubleClick={startEdit}
    >
      {editing ? (
        <input
          ref={inputRef}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === 'Tab') {
              e.preventDefault()
              confirmEdit()
            } else if (e.key === 'Escape') {
              cancelEdit()
            }
          }}
          onBlur={confirmEdit}
          className="w-full bg-transparent border-none outline-none text-sm p-0"
          placeholder={value || 'Enter value...'}
        />
      ) : (
        <div className="flex items-center gap-1.5">
          <span className="truncate">
            {effectiveConfidence === 'EMPTY' && !value ? (
              <span className="text-gray-400 italic">Not found — tap to add</span>
            ) : (
              value || '\u00A0'
            )}
          </span>

          {/* Confidence indicator */}
          {effectiveConfidence === 'MEDIUM' && (
            <div className="absolute bottom-0 left-3 right-3 h-0.5 border-b-2 border-dashed border-amber-400" />
          )}
          {effectiveConfidence === 'LOW' && (
            <span className="flex-shrink-0 text-amber-500 text-xs">⚠</span>
          )}
          {isEdited && (
            <span className="flex-shrink-0 h-1.5 w-1.5 rounded-full bg-blue-500" />
          )}
        </div>
      )}

      {/* Tooltip for MEDIUM/LOW */}
      {isSelected && sourceRegion && effectiveConfidence !== 'HIGH' && !editing && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute z-20 top-full left-0 mt-1 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg max-w-[250px]"
        >
          Read as &ldquo;{value}&rdquo; from: {sourceRegion}
        </motion.div>
      )}
    </td>
  )
}
