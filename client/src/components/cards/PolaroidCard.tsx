import { motion } from 'framer-motion'
import type { ImageCard } from '@shared/types'
import type { AnchorType } from '../../lib/slotConfig'

const MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC']

function fmtDate(iso: string) {
  const d = new Date(iso)
  return `${MONTHS[d.getMonth()]} ${String(d.getDate()).padStart(2, '0')}`
}

function TapeDecor() {
  return (
    <div
      className="masking-tape absolute -top-2 right-3 w-8 h-4 rounded-sm"
      style={{ transform: 'rotate(45deg)', zIndex: 2 }}
    />
  )
}

function PinDecor() {
  return (
    <div
      className="absolute -top-1.5 left-1/2 -translate-x-1/2 z-10"
      style={{ width: '10px', height: '10px' }}
    >
      {/* Push pin body */}
      <div
        style={{
          width: '10px',
          height: '10px',
          borderRadius: '50%',
          background: 'radial-gradient(circle at 35% 35%, #E8A0A0, #C0392B 60%, #8B2020)',
          boxShadow: '0 1px 3px rgba(0,0,0,0.25), inset 0 1px 1px rgba(255,255,255,0.3)',
        }}
      />
    </div>
  )
}

function ClipDecor() {
  return (
    <svg
      className="absolute -right-1.5 top-4 z-10"
      width="14"
      height="30"
      viewBox="0 0 14 30"
      style={{ filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.15))' }}
    >
      {/* Paper clip outline */}
      <path
        d="M4 0 L4 22 Q4 28 7 28 Q10 28 10 22 L10 6 Q10 2 7 2 Q4 2 4 6"
        fill="none"
        stroke="#B0ADA6"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Inner wire */}
      <path
        d="M6 4 L6 22 Q6 26 7 26 Q8 26 8 22 L8 6"
        fill="none"
        stroke="#C8C5BE"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  )
}

function AnchorDecor({ type }: { type: AnchorType }) {
  switch (type) {
    case 'tape': return <TapeDecor />
    case 'pin': return <PinDecor />
    case 'clip': return <ClipDecor />
  }
}

interface Props {
  image: ImageCard
  rotation: number
  anchor: AnchorType
  onClick: () => void
  onDelete: () => void
}

export function PolaroidCard({ image, rotation, anchor, onClick, onDelete }: Props) {
  const dateLabel = fmtDate(image.createdAt)
  const termLabel = image.terms[0]?.label ?? ''

  return (
    <motion.div
      className="relative group cursor-pointer w-full"
      style={{
        backgroundColor: '#FAFAF7',
        padding: '8px 8px 40px 8px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.03)',
        rotate: `${rotation}deg`,
        transformStyle: 'preserve-3d',
      }}
      initial={{ scale: 0.85, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.9, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      whileHover={{
        y: -6,
        rotate: `${rotation * 0.3}deg`,
        boxShadow: '0 8px 20px rgba(0,0,0,0.12), 0 2px 6px rgba(0,0,0,0.06)',
        transition: { type: 'spring', stiffness: 400, damping: 25 },
      }}
      onClick={onClick}
    >
      <AnchorDecor type={anchor} />

      {/* Image */}
      <img
        src={`/uploads/${image.filePath}`}
        alt=""
        className="w-full aspect-square object-cover block"
        style={{ filter: 'saturate(0.9) contrast(0.98)' }}
      />

      {/* Bottom signature area */}
      <div className="flex items-center justify-between mt-2 px-1">
        <span
          className="text-[10px] tracking-wider"
          style={{ color: 'var(--text-secondary)', fontFamily: 'monospace' }}
        >
          {dateLabel}
        </span>
        {termLabel && (
          <span
            className="text-[9px] px-1.5 py-0.5 rounded-full"
            style={{ backgroundColor: 'var(--bg-card-alt)', color: 'var(--accent-brown)' }}
          >
            {termLabel}
          </span>
        )}
      </div>

      {/* Delete button */}
      <button
        className="absolute top-1 right-1 w-5 h-5 rounded-full text-white text-xs hidden group-hover:flex items-center justify-center z-10"
        style={{ backgroundColor: 'var(--accent-red)', opacity: 0.8 }}
        onClick={(e) => { e.stopPropagation(); onDelete() }}
      >
        ×
      </button>
    </motion.div>
  )
}
