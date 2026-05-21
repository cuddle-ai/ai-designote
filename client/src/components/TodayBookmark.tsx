import { motion } from 'framer-motion'
import { getISOWeek } from '../lib/weekUtils'

interface TodayBookmarkProps {
  viewingYear: number
  viewingWeekNumber: number
  onNavigate: (year: number, weekNumber: number, page?: number | 'last') => void
}

export function TodayBookmark({ viewingYear, viewingWeekNumber, onNavigate }: TodayBookmarkProps) {
  const { year: todayYear, weekNumber: todayWeek } = getISOWeek(new Date())
  const isCurrent = viewingYear === todayYear && viewingWeekNumber === todayWeek

  return (
    <motion.div
      className="absolute cursor-pointer"
      style={{
        right: '-2px',
        top: '6px',
        zIndex: 20,
      }}
      onClick={() => onNavigate(todayYear, todayWeek, 'last')}
      initial={{ x: 4 }}
      animate={{ x: 4, opacity: isCurrent ? 0.35 : 1 }}
      whileHover={{ x: 10, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
    >
      <div
        style={{
          backgroundColor: 'var(--accent-red)',
          color: '#fff',
          fontSize: 9,
          fontFamily: 'serif',
          letterSpacing: 1,
          padding: '3px 8px 3px 6px',
          borderRadius: '0 2px 2px 0',
          boxShadow: '1px 1px 3px rgba(0,0,0,0.2)',
          whiteSpace: 'nowrap',
        }}
      >
        TODAY
      </div>
    </motion.div>
  )
}
