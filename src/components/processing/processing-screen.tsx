'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ProgressSteps } from './progress-steps'
import { TaglineRotator } from './tagline-rotator'
import { PROCESSING_STEPS } from '@/lib/utils/constants'

interface ProcessingScreenProps {
  onComplete: () => void
  apiComplete: boolean
  error: string | null
  onRetry: () => void
}

export function ProcessingScreen({ onComplete, apiComplete, error, onRetry }: ProcessingScreenProps) {
  const [activeStep, setActiveStep] = useState(0)
  const [animationDone, setAnimationDone] = useState(false)

  // Step through the animation
  useEffect(() => {
    if (activeStep >= PROCESSING_STEPS.length) {
      setAnimationDone(true)
      return
    }

    const timer = setTimeout(() => {
      setActiveStep((s) => s + 1)
    }, PROCESSING_STEPS[activeStep].duration)

    return () => clearTimeout(timer)
  }, [activeStep])

  // Complete when both animation and API are done
  useEffect(() => {
    if (animationDone && apiComplete && !error) {
      const timer = setTimeout(onComplete, 500)
      return () => clearTimeout(timer)
    }
  }, [animationDone, apiComplete, error, onComplete])

  // If API done but animation still running, that's fine — animation continues
  // If animation done but API not done, show "Almost there..."
  const showAlmostThere = animationDone && !apiComplete && !error

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -40 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gray-950"
    >
      {/* Central Visualization */}
      <div className="mb-10">
        <DataVisualization error={!!error} />
      </div>

      {/* Progress Steps */}
      {!error ? (
        <div className="mb-8">
          <ProgressSteps activeStep={activeStep} />
          {showAlmostThere && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3 mt-4"
            >
              <div className="flex h-6 w-6 items-center justify-center">
                <motion.div
                  className="h-3 w-3 rounded-full bg-blue-400"
                  animate={{ scale: [1, 1.3, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              </div>
              <span className="text-sm text-white font-medium">Almost there...</span>
            </motion.div>
          )}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center mb-8"
        >
          <p className="text-white text-lg mb-2">Something didn&apos;t work</p>
          <p className="text-gray-400 text-sm mb-6">Want to try again?</p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={onRetry}
              className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </motion.div>
      )}

      {/* Tagline */}
      {!error && (
        <div className="mt-4">
          <TaglineRotator />
        </div>
      )}
    </motion.div>
  )
}

function DataVisualization({ error }: { error: boolean }) {
  return (
    <div className="relative w-48 h-48 flex items-center justify-center">
      {/* Outer ring */}
      <motion.div
        className={`absolute inset-0 rounded-full border-2 ${error ? 'border-red-500/30' : 'border-blue-500/20'}`}
        animate={error ? {} : { scale: [1, 1.05, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Middle ring */}
      <motion.div
        className={`absolute inset-4 rounded-full border ${error ? 'border-red-500/20' : 'border-blue-400/15'}`}
        animate={error ? {} : { rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      />

      {/* Data columns animation */}
      <div className="flex gap-2 items-end h-20">
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.div
            key={i}
            className={`w-3 rounded-t ${error ? 'bg-red-500/40' : 'bg-blue-500/60'}`}
            animate={
              error
                ? { height: 8 }
                : {
                    height: [20, 40 + Math.random() * 30, 20],
                  }
            }
            transition={{
              duration: 1.2,
              delay: i * 0.15,
              repeat: error ? 0 : Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      {/* Glow effect */}
      {!error && (
        <motion.div
          className="absolute inset-8 rounded-full bg-blue-500/5 blur-xl"
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}
    </div>
  )
}
