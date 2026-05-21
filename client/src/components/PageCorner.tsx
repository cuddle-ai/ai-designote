import { useState } from 'react'
import { motion } from 'framer-motion'

interface PageCornerProps {
  side: 'left' | 'right'
  onFlip: () => void
}

export function PageCorner({ side, onFlip }: PageCornerProps) {
  const [peeled, setPeeled] = useState(false)

  const isRight = side === 'right'

  return (
    <motion.div
      className="absolute bottom-0 cursor-pointer"
      style={{
        [isRight ? 'right' : 'left']: 0,
        width: '60px',
        height: '60px',
        zIndex: 30,
        perspective: 400,
      }}
      onMouseEnter={() => setPeeled(true)}
      onMouseLeave={() => setPeeled(false)}
      onClick={onFlip}
    >
      {/* The curl triangle */}
      <motion.div
        className="absolute bottom-0"
        style={{
          [isRight ? 'right' : 'left']: 0,
          width: '50px',
          height: '50px',
          transformOrigin: isRight ? 'bottom right' : 'bottom left',
          backfaceVisibility: 'hidden',
        }}
        animate={{
          rotateZ: peeled ? (isRight ? -12 : 12) : 0,
          scale: peeled ? 1.05 : 1,
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      >
        {/* Page surface (front) */}
        <div
          className="absolute inset-0"
          style={{
            background: isRight
              ? 'linear-gradient(315deg, transparent 50%, rgba(0,0,0,0.04) 50%)'
              : 'linear-gradient(45deg, transparent 50%, rgba(0,0,0,0.04) 50%)',
          }}
        />

        {/* Curl shadow */}
        <motion.div
          className="absolute"
          style={{
            bottom: 0,
            [isRight ? 'right' : 'left']: 0,
            width: '100%',
            height: '100%',
            background: isRight
              ? 'linear-gradient(315deg, transparent 40%, rgba(0,0,0,0.08) 100%)'
              : 'linear-gradient(45deg, transparent 40%, rgba(0,0,0,0.08) 100%)',
          }}
          animate={{ opacity: peeled ? 1 : 0.5 }}
        />

        {/* Peel-back reveal (underside of page) */}
        {peeled && (
          <div
            className="absolute"
            style={{
              bottom: 0,
              [isRight ? 'right' : 'left']: 0,
              width: '30px',
              height: '30px',
              background: 'linear-gradient(135deg, #E8E3D9, #DDD8CE)',
              clipPath: isRight
                ? 'polygon(100% 0%, 100% 100%, 0% 100%)'
                : 'polygon(0% 0%, 0% 100%, 100% 100%)',
              boxShadow: '-1px -1px 3px rgba(0,0,0,0.1)',
            }}
          />
        )}
      </motion.div>
    </motion.div>
  )
}
