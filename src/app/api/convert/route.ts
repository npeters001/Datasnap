import { NextRequest, NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import { jobs } from '@/lib/jobs'
import { parseCsvFromBuffer } from '@/lib/files/parse-csv'
import { parseExcelFromBuffer } from '@/lib/files/parse-excel'
import { parsePdfFromBuffer } from '@/lib/files/parse-pdf'
import { parseImageFromBuffer } from '@/lib/files/parse-image'
import { extractData } from '@/lib/claude/extract'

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

    // Generate job ID
    const jobId = uuidv4()

    // Initialize job
    jobs.set(jobId, {
      status: 'processing',
      progress: 0,
      createdAt: Date.now(),
    })

    // Process asynchronously
    processConversion(jobId, sourceFile, exampleFile).catch((err) => {
      console.error('Conversion error:', err)
      const job = jobs.get(jobId)
      if (job) {
        job.status = 'error'
        job.error = 'Something went wrong during conversion'
      }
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
  jobId: string,
  sourceFile: File,
  exampleFile: File
) {
  const job = jobs.get(jobId)
  if (!job) return

  const startTime = Date.now()

  // Step 1: Parse source file
  job.progress = 10
  const sourceBuffer = Buffer.from(await sourceFile.arrayBuffer())
  const ext = sourceFile.name.slice(sourceFile.name.lastIndexOf('.')).toLowerCase()

  let parsedSource
  if (['.jpg', '.jpeg', '.png', '.heic', '.webp'].includes(ext)) {
    parsedSource = await parseImageFromBuffer(sourceBuffer, sourceFile.name)
  } else if (ext === '.pdf') {
    parsedSource = await parsePdfFromBuffer(sourceBuffer, sourceFile.name)
  } else if (['.xlsx', '.xls'].includes(ext)) {
    parsedSource = parseExcelFromBuffer(sourceBuffer, sourceFile.name)
  } else {
    parsedSource = parseCsvFromBuffer(sourceBuffer, sourceFile.name)
  }

  // Step 2: Parse example file
  job.progress = 25
  const exampleBuffer = Buffer.from(await exampleFile.arrayBuffer())
  const exampleExt = exampleFile.name.slice(exampleFile.name.lastIndexOf('.')).toLowerCase()

  let exampleCsvText: string
  if (['.xlsx', '.xls'].includes(exampleExt)) {
    const parsed = parseExcelFromBuffer(exampleBuffer, exampleFile.name)
    exampleCsvText = parsed.content
  } else {
    exampleCsvText = exampleBuffer.toString('utf-8')
  }

  // Step 3: Call Claude
  job.progress = 40
  const result = await extractData(parsedSource, exampleCsvText)

  // Step 4: Done
  job.progress = 100
  job.status = 'complete'
  job.data = result

  const processingTime = Date.now() - startTime
  console.log(`Conversion ${jobId} completed in ${processingTime}ms`)
}
