import type { ParsedFile } from '@/types/conversion'

export async function parsePdfFromArrayBuffer(
  buffer: ArrayBuffer,
  filename: string
): Promise<ParsedFile> {
  try {
    // Use unpdf for WASM-based PDF text extraction (Cloudflare-compatible)
    const { extractText } = await import('unpdf')
    const result = await extractText(new Uint8Array(buffer))
    const fullText = Array.isArray(result.text) ? result.text.join('\n') : String(result.text)

    if (fullText.trim().length > 50) {
      return {
        type: 'pdf',
        content: fullText,
        filename,
      }
    }
  } catch {
    // If text extraction fails, fall through to image mode
  }

  // Scanned PDF or extraction failed — send as base64 for Claude vision
  const bytes = new Uint8Array(buffer)
  const base64 = uint8ArrayToBase64(bytes)

  return {
    type: 'image',
    content: base64,
    mediaType: 'image/png',
    filename,
  }
}

function uint8ArrayToBase64(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}
