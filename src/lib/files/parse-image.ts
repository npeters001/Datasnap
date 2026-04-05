import type { ParsedFile } from '@/types/conversion'

const MIME_MAP: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.heic': 'image/heic',
  '.webp': 'image/webp',
}

export async function parseImageFromArrayBuffer(
  buffer: ArrayBuffer,
  filename: string
): Promise<ParsedFile> {
  // On Cloudflare Workers, we can't use sharp for image processing.
  // Instead, send the raw image as base64 to Claude.
  // Claude handles images up to 20MB, and we validate at upload time.
  const bytes = new Uint8Array(buffer)
  const base64 = uint8ArrayToBase64(bytes)

  const ext = filename.slice(filename.lastIndexOf('.')).toLowerCase()
  const mediaType = MIME_MAP[ext] || 'image/jpeg'

  return {
    type: 'image',
    content: base64,
    mediaType,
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
