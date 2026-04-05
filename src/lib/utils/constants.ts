export const SOURCE_ACCEPTED_TYPES: Record<string, string[]> = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/heic': ['.heic'],
  'application/pdf': ['.pdf'],
  'text/csv': ['.csv'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
  'application/vnd.ms-excel': ['.xls'],
  'text/plain': ['.txt'],
}

export const EXAMPLE_ACCEPTED_TYPES: Record<string, string[]> = {
  'text/csv': ['.csv'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
  'application/vnd.ms-excel': ['.xls'],
}

export const MAX_FILE_SIZE = 20 * 1024 * 1024 // 20MB

export const SOURCE_EXTENSIONS = Object.values(SOURCE_ACCEPTED_TYPES).flat()
export const EXAMPLE_EXTENSIONS = Object.values(EXAMPLE_ACCEPTED_TYPES).flat()

export const PROCESSING_STEPS = [
  { label: 'Reading your document...', duration: 2000 },
  { label: 'Understanding the structure...', duration: 3000 },
  { label: 'Matching to your format...', duration: 2000 },
  { label: 'Checking for anything unclear...', duration: 1000 },
] as const

export const PROCESSING_TAGLINES = [
  'This used to take hours.',
  'Your afternoon just freed up.',
  'No more copy-paste.',
  'Your colleagues are going to ask.',
] as const
