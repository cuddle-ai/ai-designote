import { useState, useCallback } from 'react'
import type { Week } from '@shared/types'
import { fetchWeek } from '../lib/api'

export function useWeek(initialYear: number, initialWeekNumber: number) {
  const [year, setYear] = useState(initialYear)
  const [weekNumber, setWeekNumber] = useState(initialWeekNumber)
  const [week, setWeek] = useState<Week | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async (y: number, w: number) => {
    setLoading(true)
    const data = await fetchWeek(y, w)
    setWeek(data)
    setYear(y)
    setWeekNumber(w)
    setLoading(false)
    return data
  }, [])

  const refresh = useCallback(() => load(year, weekNumber), [load, year, weekNumber])

  return { year, weekNumber, week, loading, load, refresh, setWeek }
}
