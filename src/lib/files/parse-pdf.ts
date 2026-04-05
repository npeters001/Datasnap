import type { ParsedFile } from '@/types/conversion'

export async function parsePdfFromBuffer(buffer: Buffer, filename: string): Promise<ParsedFile> {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const pdfParse = require('pdf-parse') as (buf: Buffer) => Promise<{ text: string }>
  const data = await pdfParse(buffer)

  // If we got meaningful text, treat as text-based PDF
  const text = data.text.trim()
  if (text.length > 50) {
    return {
      type: 'pdf',
      content: text,
      filename,
    }
  }

  // Scanned PDF — send as base64 for Claude to attempt reading
  return {
    type: 'image',
    content: buffer.toString('base64'),
    mediaType: 'image/png',
    filename,
  }
}
