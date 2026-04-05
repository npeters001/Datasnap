'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PROCESSING_TAGLINES } from '@/lib/utils/constants'

export function TaglineRotator() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % PROCESSING_TAGLINES.length)
    }, 2500)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="h-6 relative overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.p
          key={index}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="text-sm text-gray-400 text-center absolute inset-0"
        >
          {PROCESSING_TAGLINES[index]}
        </motion.p>
      </AnimatePresence>
    </div>
  )
}
