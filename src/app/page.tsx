'use client'

import { useRouter } from 'next/navigation'
import { useConvertStore } from '@/store/convert-store'
import { DropZone } from '@/components/upload/drop-zone'
import { ArrowConnector } from '@/components/upload/arrow-connector'
import { validateSourceFile, validateExampleFile } from '@/lib/files/validate'
import { SOURCE_ACCEPTED_TYPES, EXAMPLE_ACCEPTED_TYPES } from '@/lib/utils/constants'
import { motion } from 'framer-motion'

export default function LandingPage() {
  const router = useRouter()
  const {
    sourceFile,
    exampleFile,
    setSourceFile,
    setExampleFile,
  } = useConvertStore()

  const bothFilesReady = sourceFile !== null && exampleFile !== null

  async function handleConvert() {
    if (!bothFilesReady) return
    router.push('/convert')
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center">
            <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
            </svg>
          </div>
          <span className="text-lg font-semibold tracking-tight">DataSnap</span>
        </div>
        <nav className="flex items-center gap-4 text-sm">
          <a href="/pricing" className="text-gray-600 hover:text-gray-900 transition-colors">
            Pricing
          </a>
          <button className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 transition-colors">
            Try Free
          </button>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-gray-900 mb-3">
            Stop typing. Start dropping.
          </h1>
          <p className="text-lg text-gray-500 max-w-md mx-auto">
            Drop any document. Get a CSV. Done.
          </p>
        </motion.div>

        {/* Upload Zones */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="w-full max-w-2xl"
        >
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-0">
            <div className="flex-1 w-full">
              <DropZone
                label="Your document"
                subtext="Photo, PDF, spreadsheet — anything"
                accept={SOURCE_ACCEPTED_TYPES}
                icon="document"
                file={sourceFile}
                onFileSelect={setSourceFile}
                onFileRemove={() => setSourceFile(null)}
                validate={validateSourceFile}
              />
            </div>

            <ArrowConnector active={bothFilesReady} />

            <div className="flex-1 w-full">
              <DropZone
                label="What you want it to look like"
                subtext="A CSV with your headers is enough"
                helperText="Even a blank spreadsheet with just headers works"
                accept={EXAMPLE_ACCEPTED_TYPES}
                icon="table"
                file={exampleFile}
                onFileSelect={setExampleFile}
                onFileRemove={() => setExampleFile(null)}
                validate={validateExampleFile}
              />
            </div>
          </div>

          {/* Convert Button */}
          <motion.button
            onClick={handleConvert}
            disabled={!bothFilesReady}
            whileHover={bothFilesReady ? { scale: 1.01 } : {}}
            whileTap={bothFilesReady ? { scale: 0.99 } : {}}
            className={`
              mt-6 w-full rounded-xl py-3.5 text-sm font-semibold transition-all duration-200
              ${
                bothFilesReady
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25 hover:bg-blue-700 cursor-pointer'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }
            `}
          >
            {bothFilesReady ? 'Convert →' : 'Drop both files to begin'}
          </motion.button>
        </motion.div>

        {/* Privacy note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-16 text-center"
        >
          <p className="text-xs text-gray-400 mb-4">
            Your files are never stored. Processed and deleted immediately.
          </p>
        </motion.div>
      </main>

      {/* Below the fold — Use Cases */}
      <section className="bg-gray-50 px-6 py-20">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-center text-2xl font-bold text-gray-900 mb-3">
            See it work in 15 seconds
          </h2>
          <p className="text-center text-gray-500 mb-12 max-w-md mx-auto">
            Whatever format you&apos;re fighting with, DataSnap converts it.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              {
                title: 'Paper form \u2192 Munis import',
                desc: 'Photograph any paper form and get a clean CSV ready for your system.',
              },
              {
                title: 'Supplier PDF \u2192 Shopify products',
                desc: 'Turn supplier catalogs into product import files automatically.',
              },
              {
                title: 'Scanned timesheet \u2192 Payroll CSV',
                desc: 'Convert handwritten timesheets into payroll-ready spreadsheets.',
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-xl bg-white border border-gray-200 p-6 shadow-sm"
              >
                <div className="h-32 rounded-lg bg-gray-100 mb-4 flex items-center justify-center text-gray-400 text-xs">
                  Before \u2192 After
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{card.title}</h3>
                <p className="text-sm text-gray-500">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="px-6 py-20">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-center text-2xl font-bold text-gray-900 mb-12">
            How it works
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {[
              {
                step: '1',
                title: 'Drop your document',
                desc: 'Photo, PDF, spreadsheet, or CSV \u2014 whatever you have.',
              },
              {
                step: '2',
                title: 'Drop an example',
                desc: "A CSV with your column headers. That's all it needs.",
              },
              {
                step: '3',
                title: 'Download your CSV',
                desc: 'Clean, formatted, and ready to import. In seconds.',
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600 font-bold text-sm">
                  {item.step}
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{item.title}</h3>
                <p className="text-sm text-gray-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 px-6 py-8">
        <div className="max-w-4xl mx-auto flex items-center justify-between text-xs text-gray-400">
          <span>DataSnap</span>
          <span>Your files are never stored. Processed and deleted immediately.</span>
        </div>
      </footer>
    </div>
  )
}
