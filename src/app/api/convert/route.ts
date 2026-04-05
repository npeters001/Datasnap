import { NextRequest, NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import { setJob, updateJob } from '@/lib/jobs'
import { parseCsvFromArrayBuffer } from '@/lib/files/parse-csv'
import { parseExcelFromArrayBuffer } from '@/lib/files/parse-excel'
import { parsePdfFromArrayBuffer } from '@/lib/files/parse-pdf'
import { parseImageFromArrayBuffer } from '@/lib/files/parse-image'
import { extractData } from '@/lib/claude/extract'
import type { CloudflareEnv } from '@/types/cloudflare'

// Access Cloudflare bindings via the request context
function getKV(): KVNamespace | undefined {
  try {
    const env = process.env as unknown as CloudflareEnv
    return env.JOBS_KV
  } catch {
    return undefined
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const sourceFile = formData.get('source') as File | null
    const exampleFile = formData.get('example') as File | null

    if (!sourceFile || !exampleFile) {
      return NextResponse.json(
        { error: 'Both source and example files are required' },
        { status: 400 }
      )
    }

    const jobId = uuidv4()
    const kv = getKV()

    // Initialize job
    await setJob(kv, jobId, {
      status: 'processing',
      progress: 0,
      createdAt: Date.now(),
    })

    // Process asynchronously
    processConversion(kv, jobId, sourceFile, exampleFile).catch(async (err) => {
      console.error('Conversion error:', err)
      await updateJob(kv, jobId, {
        status: 'error',
        error: 'Something went wrong during conversion',
      })
    })

    return NextResponse.json({ jobId })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: 'Failed to process upload' },
      { status: 500 }
    )
  }
}

async function processConversion(
  kv: KVNamespace | undefined,
  jobId: string,
  sourceFile: File,
  exampleFile: File
) {
  const startTime = Date.now()

  // Step 1: Parse source file
  await updateJob(kv, jobId, { progress: 10 })
  const sourceBuffer = await sourceFile.arrayBuffer()
  const ext = sourceFile.name.slice(sourceFile.name.lastIndexOf('.')).toLowerCase()

  let parsedSource
  if (['.jpg', '.jpeg', '.png', '.heic', '.webp'].includes(ext)) {
    parsedSource = await parseImageFromArrayBuffer(sourceBuffer, sourceFile.name)
  } else if (ext === '.pdf') {
    parsedSource = await parsePdfFromArrayBuffer(sourceBuffer, sourceFile.name)
  } else if (['.xlsx', '.xls'].includes(ext)) {
    parsedSource = parseExcelFromArrayBuffer(sourceBuffer, sourceFile.name)
  } else {
    parsedSource = await parseCsvFromArrayBuffer(sourceBuffer, sourceFile.name)
  }

  // Step 2: Parse example file
  await updateJob(kv, jobId, { progress: 25 })
  const exampleBuffer = await exampleFile.arrayBuffer()
  const exampleExt = exampleFile.name.slice(exampleFile.name.lastIndexOf('.')).toLowerCase()

  let exampleCsvText: string
  if (['.xlsx', '.xls'].includes(exampleExt)) {
    const parsed = parseExcelFromArrayBuffer(exampleBuffer, exampleFile.name)
    exampleCsvText = parsed.content
  } else {
    exampleCsvText = new TextDecoder().decode(exampleBuffer)
  }

  // Step 3: Call Claude
  await updateJob(kv, jobId, { progress: 40 })
  const result = await extractData(parsedSource, exampleCsvText)

  // Step 4: Done
  await updateJob(kv, jobId, {
    progress: 100,
    status: 'complete',
    data: result,
  })

  const processingTime = Date.now() - startTime
  console.log(`Conversion ${jobId} completed in ${processingTime}ms`)
}
