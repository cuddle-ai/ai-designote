import { motion } from 'framer-motion'

interface Props {
  year: number
  weekNumber: number
  weekStart: Date
  weekEnd: Date
  onPrev: () => void
  onNext: () => void
}

const MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC']

function fmtDay(d: Date) {
  return String(d.getDate()).padStart(2, '0')
}

export function WeekNav({ year, weekNumber, weekStart, weekEnd, onPrev, onNext }: Props) {
  const startMon = MONTHS[weekStart.getMonth()]
  const endMon   = MONTHS[weekEnd.getMonth()]

  return (
    <nav className="flex items-center justify-between px-8 py-5 bg-metallic-nav">
      <motion.button
        onClick={onPrev}
        className="text-lg font-light tracking-widest"
        style={{ color: 'var(--text-secondary)' }}
        whileHover={{ x: -4 }}
        whileTap={{ scale: 0.9 }}
      >
        ←
      </motion.button>

      <div className="flex items-end gap-3 select-none">
        <span
          className="text-[10px] tracking-[0.3em] leading-none"
          style={{
            writingMode: 'vertical-rl',
            color: 'var(--text-secondary)',
            letterSpacing: '0.3em',
          }}
        >
          {year}
        </span>

        <span
          className="font-serif text-4xl leading-none"
          style={{ color: 'var(--accent-brown)' }}
        >
          W{String(weekNumber).padStart(2, '0')}
        </span>

        <div className="flex items-baseline gap-1">
          <span className="text-[10px] tracking-widest uppercase" style={{ color: 'var(--text-secondary)' }}>
            {startMon}
          </span>
          <span className="text-3xl font-bold leading-none" style={{ color: 'var(--text-primary)' }}>
            {fmtDay(weekStart)}
          </span>
          <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>▶</span>
          <span className="text-[10px] tracking-widest uppercase" style={{ color: 'var(--text-secondary)' }}>
            {endMon}
          </span>
          <span className="text-3xl font-bold leading-none" style={{ color: 'var(--text-primary)' }}>
            {fmtDay(weekEnd)}
          </span>
        </div>
      </div>

      <motion.button
        onClick={onNext}
        className="text-lg font-light tracking-widest"
        style={{ color: 'var(--text-secondary)' }}
        whileHover={{ x: 4 }}
        whileTap={{ scale: 0.9 }}
      >
        →
      </motion.button>
    </nav>
  )
}
