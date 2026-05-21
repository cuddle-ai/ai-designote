export function getISOWeek(date: Date): { year: number; weekNumber: number } {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7))
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  const weekNumber = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
  return { year: d.getUTCFullYear(), weekNumber }
}

export function getWeekDateRange(year: number, weekNumber: number): { start: Date; end: Date } {
  const jan4 = new Date(Date.UTC(year, 0, 4))
  const dayOfWeek = jan4.getUTCDay() || 7
  const start = new Date(jan4)
  start.setUTCDate(jan4.getUTCDate() + 1 - dayOfWeek + (weekNumber - 1) * 7)
  const end = new Date(start)
  end.setUTCDate(start.getUTCDate() + 6)
  return { start, end }
}

export function addWeeks(year: number, weekNumber: number, delta: number): { year: number; weekNumber: number } {
  const { start } = getWeekDateRange(year, weekNumber)
  start.setUTCDate(start.getUTCDate() + delta * 7)
  return getISOWeek(start)
}

export const DAY_LABELS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'] as const

export const MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'] as const

export function getMonthGrid(year: number, month: number): (number | null)[][] {
  const firstDay = new Date(year, month, 1)
  const startDow = firstDay.getDay() || 7 // Mon=1 ... Sun=7
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const cells: (number | null)[] = []

  // Leading blanks for days before the 1st
  for (let i = startDow - 1; i > 0; i--) {
    cells.push(null)
  }

  // Current month dates
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(d)
  }

  // Pad to full weeks (6 rows × 7 = 42)
  while (cells.length < 42) {
    cells.push(null)
  }

  // Split into weeks
  const weeks: (number | null)[][] = []
  for (let i = 0; i < 42; i += 7) {
    weeks.push(cells.slice(i, i + 7))
  }

  return weeks
}
