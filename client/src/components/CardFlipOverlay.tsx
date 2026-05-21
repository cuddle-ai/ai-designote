import { motion, AnimatePresence } from 'framer-motion'
import type { ImageCard as ImageCardType } from '@shared/types'

interface Props {
  image: ImageCardType
  onClose: () => void
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.25 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
}

const cardVariants = {
  hidden: {
    rotateY: -100,
    rotateX: 8,
    scale: 0.5,
    opacity: 0,
    y: 40,
  },
  visible: {
    rotateY: 0,
    rotateX: 0,
    scale: 1,
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 120,
      damping: 18,
      mass: 0.8,
    },
  },
  exit: {
    rotateY: 80,
    rotateX: -5,
    scale: 0.5,
    opacity: 0,
    y: 30,
    transition: { duration: 0.25, ease: [0.25, 1, 0.5, 1] },
  },
}

const termVariants = {
  hidden: { opacity: 0, x: -12 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: {
      delay: 0.35 + i * 0.07,
      duration: 0.3,
      ease: [0.25, 1, 0.5, 1],
    },
  }),
}

function CloseDecoration({ decorIndex, onClose }: { decorIndex: number; onClose: () => void }) {
  const baseClass = "absolute -top-3 -right-3 z-20 group/close"

  switch (decorIndex) {
    case 0:
      return (
        <motion.button
          className={baseClass}
          onClick={onClose}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, type: 'spring', stiffness: 300, damping: 20 }}
          whileHover={{ y: -4, scale: 1.1 }}
          whileTap={{ scale: 0.85 }}
        >
          <div className="relative cursor-pointer" style={{ width: 28, height: 36 }}>
            {/* Binder clip body */}
            <svg width="28" height="36" viewBox="0 0 28 36" fill="none">
              {/* Clip arms */}
              <rect x="4" y="0" width="3" height="28" rx="1.5" fill="#8A9AAE" />
              <rect x="21" y="0" width="3" height="28" rx="1.5" fill="#8A9AAE" />
              {/* Clip top bridge */}
              <rect x="4" y="0" width="20" height="4" rx="2" fill="#9AABB8" />
              {/* Clip bottom fold */}
              <path d="M4 28 Q4 34 14 34 Q24 34 24 28" stroke="#7A8A9E" strokeWidth="3" fill="none" strokeLinecap="round" />
              {/* Highlight */}
              <rect x="5" y="1" width="1.5" height="26" rx="0.75" fill="rgba(255,255,255,0.3)" />
            </svg>
            {/* Close × inside clip */}
            <span
              className="absolute inset-0 flex items-center justify-center text-[11px] font-bold opacity-0 group-hover/close:opacity-100 transition-opacity"
              style={{ color: '#fff', textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}
            >×</span>
          </div>
        </motion.button>
      )
    case 1:
      return (
        <motion.button
          className={baseClass}
          onClick={onClose}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.5, type: 'spring', stiffness: 500, damping: 12 }}
          whileHover={{ scale: 1.3, y: -2 }}
          whileTap={{ scale: 0.7 }}
        >
          <div className="w-6 h-6 rounded-full cursor-pointer"
            style={{
              background: 'radial-gradient(circle at 35% 35%, #6B7B8D, #4A5B6D)',
              boxShadow: '0 3px 0 #4A5B6D, 0 4px 10px rgba(107, 123, 141, 0.3)',
            }}>
            <span className="flex items-center justify-center w-full h-full text-white text-[10px] font-bold opacity-0 group-hover/close:opacity-100 transition-opacity">×</span>
          </div>
        </motion.button>
      )
    case 2:
      return (
        <motion.button
          className={baseClass}
          onClick={onClose}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.4, duration: 0.2 }}
          whileHover={{ rotate: -8, y: -3, scale: 1.1 }}
          whileTap={{ scale: 0.85, rotate: 15 }}
        >
          <div className="w-9 h-12 rounded-sm rotate-12 cursor-pointer relative"
            style={{
              background: 'repeating-linear-gradient(45deg, #B0ADA6, #B0ADA6 3px, #A0A09A 3px, #A0A09A 6px)',
              opacity: 0.8,
            }}>
            <span className="absolute inset-0 flex items-center justify-center text-white text-[10px] font-bold opacity-0 group-hover/close:opacity-100 transition-opacity drop-shadow-sm">×</span>
          </div>
        </motion.button>
      )
    default:
      return (
        <motion.button
          className={baseClass}
          onClick={onClose}
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.5, type: 'spring', stiffness: 400, damping: 15 }}
          whileHover={{ scale: 1.3, rotate: 20 }}
          whileTap={{ scale: 0.7, rotate: -30 }}
        >
          <div className="w-6 h-6 cursor-pointer relative"
            style={{
              background: 'linear-gradient(135deg, #6B7B8D, #4A5B6D)',
              clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)',
            }}>
            <span className="absolute inset-0 flex items-center justify-center text-white text-[8px] font-bold opacity-0 group-hover/close:opacity-100 transition-opacity"
              style={{ clipPath: 'none' }}>×</span>
          </div>
        </motion.button>
      )
  }
}

export function CardFlipOverlay({ image, onClose }: Props) {
  const decorIndex = image.id % 4

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        backgroundColor: 'rgba(26, 26, 24, 0.12)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
      }}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      <motion.div
        className="relative"
        style={{
          backgroundColor: 'var(--bg-card)',
          perspective: 1200,
          transformStyle: 'preserve-3d',
        }}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        <CloseDecoration decorIndex={decorIndex} onClose={onClose} />

        <div
          className="rounded-sm shadow-lg flex overflow-hidden"
          style={{ maxHeight: '85vh', width: '90vw', maxWidth: '720px', border: '1px solid var(--border-muted)' }}
        >
          {/* 左侧：图片 */}
          <div
            className="flex items-center justify-center shrink-0"
            style={{ width: '55%', maxHeight: '85vh', backgroundColor: 'var(--bg-card-alt)' }}
          >
            <img
              src={`/uploads/${image.filePath}`}
              alt=""
              className="max-w-full max-h-[85vh] object-contain"
            />
          </div>

          {/* 右侧：Term 详情列表 */}
          <div
            className="flex-1 overflow-y-auto p-5 space-y-3"
            style={{ minWidth: 0 }}
          >
            <motion.h3
              className="font-serif text-sm mb-3 pb-2"
              style={{ color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-muted)' }}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.2 }}
            >
              Design Terms
            </motion.h3>
            <AnimatePresence>
              {image.terms.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">No terms yet</p>
              ) : (
                image.terms.map((term, i) => (
                  <motion.div
                    key={term.id}
                    className="stitch-border p-3 rounded-lg"
                    variants={termVariants}
                    custom={i}
                    initial="hidden"
                    animate="visible"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className="inline-block text-xs px-2 py-0.5 rounded-full font-medium"
                        style={{ backgroundColor: 'var(--bg-card-alt)', color: 'var(--accent-brown)' }}
                      >
                        {term.label}
                      </span>
                    </div>
                    {term.description && (
                      <p className="text-xs text-[var(--text-secondary)] whitespace-pre-line leading-relaxed">
                        {term.description}
                      </p>
                    )}
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
