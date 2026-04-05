import type { ParsedFile } from '@/types/conversion'

const MIME_MAP: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.heic': 'image/heic',
  '.webp': 'image/webp',
}

export async function parseImageFromBuffer(
  buffer: Buffer,
  filename: string
): Promise<ParsedFile> {
  const sharp = (await import('sharp')).default

  // Get metadata
  const metadata = await sharp(buffer).metadata()
  const originalSize = buffer.length

  let processedBuffer = buffer

  // Compress if > 5MB or dimensions > 4000px
  if (
    originalSize > 5 * 1024 * 1024 ||
    (metadata.width && metadata.width > 4000) ||
    (metadata.height && metadata.height > 4000)
  ) {
    processedBuffer = await sharp(buffer)
      .resize(3000, 3000, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 85 })
      .toBuffer()
  }

  const ext = filename.slice(filename.lastIndexOf('.')).toLowerCase()
  const mediaType = MIME_MAP[ext] || 'image/jpeg'

  return {
    type: 'image',
    content: processedBuffer.toString('base64'),
    mediaType: processedBuffer === buffer ? mediaType : 'image/jpeg',
    filename,
  }
}
