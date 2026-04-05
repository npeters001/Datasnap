import { NextRequest, NextResponse } from 'next/server'
import { jobs } from '@/lib/jobs'

export async function GET(
  _req: NextRequest,
  { params }: { params: { jobId: string } }
) {
  const job = jobs.get(params.jobId)

  if (!job) {
    return NextResponse.json({ error: 'Job not found' }, { status: 404 })
  }

  return NextResponse.json({
    status: job.status,
    progress: job.progress,
    data: job.data ?? null,
    error: job.error ?? null,
  })
}
