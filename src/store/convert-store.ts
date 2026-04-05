'use client'

import { create } from 'zustand'
import type { ExtractionResult } from '@/types/conversion'

export type FlowStep = 'upload' | 'processing' | 'confirm' | 'complete'

interface ConvertState {
  step: FlowStep
  sourceFile: File | null
  exampleFile: File | null
  sourcePreviewUrl: string | null
  jobId: string | null
  result: ExtractionResult | null
  editedCells: Record<string, string> // "rowIndex:colName" -> value
  error: string | null

  setSourceFile: (file: File | null) => void
  setExampleFile: (file: File | null) => void
  startProcessing: (jobId: string) => void
  setResult: (result: ExtractionResult) => void
  setError: (error: string) => void
  editCell: (rowIndex: number, colName: string, value: string) => void
  undoEdit: (rowIndex: number, colName: string) => void
  getEffectiveValue: (rowIndex: number, colName: string) => string
  reset: () => void
}

const initialState = {
  step: 'upload' as FlowStep,
  sourceFile: null,
  exampleFile: null,
  sourcePreviewUrl: null,
  jobId: null,
  result: null,
  editedCells: {},
  error: null,
}

export const useConvertStore = create<ConvertState>((set, get) => ({
  ...initialState,

  setSourceFile: (file) => {
    const prev = get().sourcePreviewUrl
    if (prev) URL.revokeObjectURL(prev)
    const previewUrl = file && file.type.startsWith('image/') ? URL.createObjectURL(file) : null
    set({ sourceFile: file, sourcePreviewUrl: previewUrl, error: null })
  },

  setExampleFile: (file) => {
    set({ exampleFile: file, error: null })
  },

  startProcessing: (jobId) => {
    set({ step: 'processing', jobId, error: null })
  },

  setResult: (result) => {
    set({ step: 'confirm', result, editedCells: {} })
  },

  setError: (error) => {
    set({ error, step: get().step === 'processing' ? 'upload' : get().step })
  },

  editCell: (rowIndex, colName, value) => {
    const key = `${rowIndex}:${colName}`
    set((state) => ({
      editedCells: { ...state.editedCells, [key]: value },
    }))
  },

  undoEdit: (rowIndex, colName) => {
    const key = `${rowIndex}:${colName}`
    set((state) => {
      const rest = { ...state.editedCells }
      delete rest[key]
      return { editedCells: rest }
    })
  },

  getEffectiveValue: (rowIndex, colName) => {
    const state = get()
    const key = `${rowIndex}:${colName}`
    if (key in state.editedCells) return state.editedCells[key]
    return state.result?.rows[rowIndex]?.[colName]?.value ?? ''
  },

  reset: () => {
    const prev = get().sourcePreviewUrl
    if (prev) URL.revokeObjectURL(prev)
    set(initialState)
  },
}))
