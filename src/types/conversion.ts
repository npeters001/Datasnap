export type ConfidenceLevel = 'HIGH' | 'MEDIUM' | 'LOW' | 'EMPTY'

export interface ExtractedCell {
  value: string
  confidence: ConfidenceLevel
  sourceRegion?: string
  reasoning?: string
}

export interface ExtractionResult {
  columns: string[]
  rows: Record<string, ExtractedCell>[]
  summary: {
    totalRows: number
    highConfidence: number
    mediumConfidence: number
    lowConfidence: number
    emptyFields: number
  }
}

export interface ConversionJob {
  status: 'processing' | 'complete' | 'error'
  progress: number
  data?: ExtractionResult
  error?: string
  createdAt: number
}

export type FileType = 'image' | 'pdf' | 'csv' | 'excel' | 'text'

export interface ParsedFile {
  type: FileType
  content: string       // text content or base64 for images
  mediaType?: string    // MIME type for images
  filename: string
}
