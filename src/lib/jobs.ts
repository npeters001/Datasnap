import type { ConversionJob } from '@/types/conversion'

// In-memory job store (swap to Redis for production)
export const jobs = new Map<string, ConversionJob>()

// Clean up old jobs every minute
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now()
    jobs.forEach((job, id) => {
      if (now - job.createdAt > 5 * 60 * 1000) {
        jobs.delete(id)
      }
    })
  }, 60_000)
}
