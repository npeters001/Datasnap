'use client'

import { motion } from 'framer-motion'

interface ArrowConnectorProps {
  active: boolean
}

export function ArrowConnector({ active }: ArrowConnectorProps) {
  return (
    <div className="flex items-center justify-center px-4">
      <div className="relative flex items-center">
        <motion.div
          className={`h-0.5 w-12 rounded-full transition-colors duration-300 ${
            active ? 'bg-blue-500' : 'bg-gray-300'
          }`}
        />
        {active && (
          <motion.div
            className="absolute h-2 w-2 rounded-full bg-blue-500"
            animate={{ x: [0, 48, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
        <motion.svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          className={`-ml-1 transition-colors duration-300 ${
            active ? 'text-blue-500' : 'text-gray-300'
          }`}
        >
          <path d="M2 1L10 6L2 11" fill="currentColor" />
        </motion.svg>
      </div>
    </div>
  )
}
