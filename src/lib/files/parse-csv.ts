import type { ParsedFile } from '@/types/conversion'

export function parseCsvFromText(text: string, filename: string): ParsedFile {
  return {
    type: 'csv',
    content: text,
    filename,
  }
}

export async function parseCsvFromArrayBuffer(
  buffer: ArrayBuffer,
  filename: string
): Promise<ParsedFile> {
  const text = new TextDecoder().decode(buffer)
  return parseCsvFromText(text, filename)
}
