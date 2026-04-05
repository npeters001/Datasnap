'use client'

import { motion } from 'framer-motion'
import { PROCESSING_STEPS } from '@/lib/utils/constants'

interface ProgressStepsProps {
  activeStep: number
}

export function ProgressSteps({ activeStep }: ProgressStepsProps) {
  return (
    <div className="flex flex-col gap-4">
      {PROCESSING_STEPS.map((step, index) => {
        const isComplete = index < activeStep
        const isCurrent = index === activeStep
        const isVisible = index <= activeStep

        if (!isVisible) return null

        return (
          <motion.div
            key={step.label}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="flex items-center gap-3"
          >
            <div className="flex-shrink-0">
              {isComplete ? (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500"
                >
                  <svg className="h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                </motion.div>
              ) : isCurrent ? (
                <div className="flex h-6 w-6 items-center justify-center">
                  <motion.div
                    className="h-3 w-3 rounded-full bg-blue-400"
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                </div>
              ) : (
                <div className="flex h-6 w-6 items-center justify-center">
                  <div className="h-2 w-2 rounded-full bg-gray-600" />
                </div>
              )}
            </div>
            <span
              className={`text-sm ${
                isComplete
                  ? 'text-gray-400'
                  : isCurrent
                  ? 'text-white font-medium'
                  : 'text-gray-500'
              }`}
            >
              {step.label}
            </span>
          </motion.div>
        )
      })}
    </div>
  )
}
