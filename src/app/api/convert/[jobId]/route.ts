import { NextRequest, NextResponse } from 'next/server'
import { getJob } from '@/lib/jobs'
import type { CloudflareEnv } from '@/types/cloudflare'

function getKV(): KVNamespace | undefined {
  try {
    const env = process.env as unknown as CloudflareEnv
    return env.JOBS_KV
  } catch {
    return undefined
  }
}

export async function GET(
  _req: NextRequest,
  props: { params: Promise<{ jobId: string }> }
) {
  const { jobId } = await props.params
  const kv = getKV()
  const job = await getJob(kv, jobId)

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
