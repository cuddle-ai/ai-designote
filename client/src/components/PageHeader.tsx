import { motion } from 'framer-motion'
import { MONTHS } from '../lib/weekUtils'

interface PageHeaderProps {
  weekNumber: number
  start: Date
  end: Date
  onCalendarOpen: () => void
}

export function PageHeader({ weekNumber, start, end, onCalendarOpen }: PageHeaderProps) {
  return (
    <div
      className="absolute"
      style={{ top: '24px', left: '60px', right: '24px', zIndex: 10 }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <div
            className="font-serif"
            style={{ fontSize: 22, color: '#3A3A3A', letterSpacing: '0.04em' }}
          >
            Week {weekNumber}
          </div>
          <div
            className="font-caveat"
            style={{ fontSize: 11, color: '#8A8278', letterSpacing: '0.05em', marginTop: 2 }}
          >
            {MONTHS[start.getMonth()]} {start.getDate()} — {MONTHS[end.getMonth()]} {end.getDate()}, {start.getFullYear()}
          </div>
          <div
            style={{
              width: 60,
              height: 1,
              backgroundColor: 'rgba(139, 115, 85, 0.3)',
              marginTop: 6,
            }}
          />
        </div>

        {/* Calendar icon trigger */}
        <motion.button
          onClick={onCalendarOpen}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 2,
            flexShrink: 0,
          }}
          whileHover={{ scale: 1.12, filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.15))' }}
          whileTap={{ scale: 0.95 }}
          title="Select date"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <rect x="2" y="4" width="20" height="18" rx="2" fill="var(--bg-card)" stroke="var(--accent-brown)" strokeWidth="1.2" />
            <rect x="2" y="4" width="20" height="6" rx="2" fill="var(--accent-brown)" />
            <line x1="7" y1="2" x2="7" y2="6" stroke="var(--accent-brown)" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="17" y1="2" x2="17" y2="6" stroke="var(--accent-brown)" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="8" cy="15" r="1.2" fill="var(--accent-red)" />
            <circle cx="12" cy="15" r="1" fill="var(--accent-brown)" opacity="0.5" />
            <circle cx="16" cy="15" r="1" fill="var(--accent-brown)" opacity="0.5" />
            <circle cx="8" cy="19" r="1" fill="var(--accent-brown)" opacity="0.5" />
          </svg>
        </motion.button>
      </div>
    </div>
  )
}
