import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { getISOWeek, getMonthGrid, MONTHS } from '../lib/weekUtils'

interface TearOffCalendarProps {
  initialYear: number
  initialMonth: number
  viewingYear: number
  viewingWeekNumber: number
  onSelect: (year: number, weekNumber: number) => void
  onClose: () => void
}

const DAY_HEADS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

export function TearOffCalendar({
  initialYear,
  initialMonth,
  viewingYear,
  viewingWeekNumber,
  onSelect,
  onClose,
}: TearOffCalendarProps) {
  const [month, setMonth] = useState(initialMonth)
  const [year, setYear] = useState(initialYear)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose()
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [onClose])

  useEffect(() => {
    function handleEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [onClose])

  function prevMonth() {
    if (month === 0) { setMonth(11); setYear(y => y - 1) }
    else setMonth(m => m - 1)
  }

  function nextMonth() {
    if (month === 11) { setMonth(0); setYear(y => y + 1) }
    else setMonth(m => m + 1)
  }

  function handleDateClick(day: number) {
    const date = new Date(year, month, day)
    const { year: wy, weekNumber: wn } = getISOWeek(date)
    onSelect(wy, wn)
  }

  const weeks = getMonthGrid(year, month)
  const today = new Date()
  const todayDay = today.getDate()
  const todayMonth = today.getMonth()
  const todayYear = today.getFullYear()

  function isViewingWeek(day: number): boolean {
    const date = new Date(year, month, day)
    const { year: wy, weekNumber: wn } = getISOWeek(date)
    return wy === viewingYear && wn === viewingWeekNumber
  }

  return (
    <motion.div
        ref={containerRef}
        className="absolute"
        style={{
          top: '56px',
          right: '12px',
          zIndex: 40,
          width: 240,
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-muted)',
          borderRadius: 1,
          boxShadow: '3px 4px 14px rgba(0,0,0,0.15), 1px 2px 4px rgba(0,0,0,0.08)',
          overflow: 'hidden',
        }}
        initial={{ opacity: 0, y: -8, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.95 }}
        transition={{ duration: 0.2, ease: [0.25, 1, 0.5, 1] }}
      >
        {/* Binder holes */}
        <div style={{ position: 'relative', height: 8, backgroundColor: 'var(--bg-card)' }}>
          {[25, 50, 75].map((pct) => (
            <div
              key={pct}
              style={{
                position: 'absolute',
                top: 1,
                left: `${pct}%`,
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: 'var(--bg-desk)',
                border: '1px solid #ccc',
                transform: 'translateX(-50%)',
              }}
            />
          ))}
        </div>

        {/* Month header */}
        <div
          style={{
            backgroundColor: 'var(--accent-brown)',
            padding: '5px 12px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <button
            onClick={prevMonth}
            style={{ color: '#FAFAF7', background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, padding: '0 4px', fontFamily: 'serif' }}
          >
            ‹
          </button>
          <span style={{ color: '#FAFAF7', fontSize: 12, fontFamily: 'serif', letterSpacing: 1 }}>
            {MONTHS[month]} {year}
          </span>
          <button
            onClick={nextMonth}
            style={{ color: '#FAFAF7', background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, padding: '0 4px', fontFamily: 'serif' }}
          >
            ›
          </button>
        </div>

        {/* Tear line */}
        <div style={{ borderBottom: '2px dashed rgba(139,115,85,0.3)', margin: '0 4px' }} />

        {/* Day headers */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            padding: '4px 8px 0',
            fontSize: 9,
            color: 'var(--text-secondary)',
            textAlign: 'center',
            fontFamily: 'monospace',
          }}
        >
          {DAY_HEADS.map(d => <span key={d}>{d}</span>)}
        </div>

        {/* Date grid */}
        <div style={{ padding: '2px 8px 8px' }}>
          {weeks.map((week, wi) => (
            <div key={wi} style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 1 }}>
              {week.map((day, di) => {
                if (day === null) {
                  return <span key={di} style={{ height: 24 }} />
                }
                const isToday = day === todayDay && month === todayMonth && year === todayYear
                const isViewing = isViewingWeek(day)

                return (
                  <button
                    key={di}
                    onClick={() => handleDateClick(day)}
                    style={{
                      height: 24,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 10,
                      color: 'var(--text-primary)',
                      background: isToday
                        ? 'var(--accent-red)'
                        : isViewing
                          ? 'var(--bg-card-alt)'
                          : 'transparent',
                      borderRadius: isToday ? '50%' : 2,
                      fontWeight: isToday ? 700 : 400,
                      border: 'none',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    <span style={{ color: isToday ? '#fff' : 'var(--text-primary)' }}>{day}</span>
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </motion.div>
  )
}
