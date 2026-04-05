import { z } from 'zod/v4'

export const CellConfidence = z.enum(['HIGH', 'MEDIUM', 'LOW', 'EMPTY'])

export const ExtractedCellSchema = z.object({
  value: z.string(),
  confidence: CellConfidence,
  sourceRegion: z.string().optional(),
  reasoning: z.string().optional(),
})

export const ExtractionResultSchema = z.object({
  columns: z.array(z.string()),
  rows: z.array(z.record(z.string(), ExtractedCellSchema)),
  summary: z.object({
    totalRows: z.number(),
    highConfidence: z.number(),
    mediumConfidence: z.number(),
    lowConfidence: z.number(),
    emptyFields: z.number(),
  }),
})

export type ExtractionResultFromSchema = z.infer<typeof ExtractionResultSchema>
