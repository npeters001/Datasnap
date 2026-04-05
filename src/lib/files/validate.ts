import { MAX_FILE_SIZE, SOURCE_EXTENSIONS, EXAMPLE_EXTENSIONS } from '@/lib/utils/constants'

export type ValidationResult =
  | { valid: true }
  | { valid: false; message: string }

export function validateSourceFile(file: File): ValidationResult {
  const ext = getExtension(file.name)
  if (!SOURCE_EXTENSIONS.includes(ext)) {
    return { valid: false, message: `Try a photo, PDF, spreadsheet, or CSV` }
  }
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, message: 'This file is too large — try under 20MB' }
  }
  return { valid: true }
}

export function validateExampleFile(file: File): ValidationResult {
  const ext = getExtension(file.name)
  if (!EXAMPLE_EXTENSIONS.includes(ext)) {
    return { valid: false, message: 'Try a .csv or .xlsx for this one' }
  }
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, message: 'This file is too large — try under 20MB' }
  }
  return { valid: true }
}

function getExtension(filename: string): string {
  const dot = filename.lastIndexOf('.')
  if (dot === -1) return ''
  return filename.slice(dot).toLowerCase()
}
