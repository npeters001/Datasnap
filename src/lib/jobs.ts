import type { ConversionJob } from '@/types/conversion'

const JOB_TTL_SECONDS = 300 // 5 minutes

/**
 * Job store backed by Cloudflare KV.
 * Falls back to in-memory Map for local development.
 */

// In-memory fallback for local dev (no KV available)
const memoryStore = new Map<string, ConversionJob>()

export async function getJob(
  kv: KVNamespace | undefined,
  jobId: string
): Promise<ConversionJob | null> {
  if (kv) {
    const data = await kv.get(jobId, 'json')
    return data as ConversionJob | null
  }
  return memoryStore.get(jobId) ?? null
}

export async function setJob(
  kv: KVNamespace | undefined,
  jobId: string,
  job: ConversionJob
): Promise<void> {
  if (kv) {
    await kv.put(jobId, JSON.stringify(job), {
      expirationTtl: JOB_TTL_SECONDS,
    })
  } else {
    memoryStore.set(jobId, job)
  }
}

export async function updateJob(
  kv: KVNamespace | undefined,
  jobId: string,
  updates: Partial<ConversionJob>
): Promise<void> {
  const existing = await getJob(kv, jobId)
  if (!existing) return
  const updated = { ...existing, ...updates }
  await setJob(kv, jobId, updated)
}
