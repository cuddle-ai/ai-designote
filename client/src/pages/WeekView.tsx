import { useCallback, useEffect, useState } from 'react'
import type { ImageCard, Term } from '@shared/types'
import { useWeek } from '../hooks/useWeek'
import { useImageUpload } from '../hooks/useImageUpload'
import { useTerms } from '../hooks/useTerms'
import { updateNote } from '../lib/api'
import { getISOWeek, getWeekDateRange, addWeeks, MONTHS } from '../lib/weekUtils'
import { CollageCanvas } from '../components/CollageCanvas'
import { DeskSurface } from '../components/DeskSurface'
import { NotebookPage } from '../components/NotebookPage'
import { PageSurface } from '../components/PageSurface'
import { BinderRings } from '../components/BinderRings'
import { PageCorner } from '../components/PageCorner'
import { PageHeader } from '../components/PageHeader'
import { PageFooter } from '../components/PageFooter'
import { TodayBookmark } from '../components/TodayBookmark'
import { TearOffCalendar } from '../components/TearOffCalendar'
import { AnimatePresence, motion } from 'framer-motion'


const pageVariants = {
  enter: (direction: number) => ({
    rotateY: direction > 0 ? 85 : -85,
    rotateX: direction > 0 ? 3 : -3,
    x: direction > 0 ? 60 : -60,
    boxShadow: direction > 0
      ? '-8px 4px 24px rgba(0,0,0,0.18)'
      : '8px 4px 24px rgba(0,0,0,0.18)',
    opacity: 0,
  }),
  center: {
    rotateY: 0,
    rotateX: 0,
    x: 0,
    boxShadow: '4px 6px 20px rgba(0,0,0,0.15), 1px 2px 4px rgba(0,0,0,0.08)',
    opacity: 1,
  },
  exit: (direction: number) => ({
    rotateY: direction > 0 ? -85 : 85,
    rotateX: direction > 0 ? -2 : 2,
    x: direction > 0 ? -60 : 60,
    boxShadow: direction > 0
      ? '8px 4px 20px rgba(0,0,0,0.15)'
      : '-8px 4px 20px rgba(0,0,0,0.15)',
    opacity: 0,
  }),
}

const IMAGES_PER_PAGE = 9

export function WeekView() {
  const { year, weekNumber, week, loading, load, setWeek } = useWeek(2026, 17)
  const [direction, setDirection] = useState(0)
  const [currentPage, setCurrentPage] = useState(0)
  const [calendarOpen, setCalendarOpen] = useState(false)
  useEffect(() => {
    const { year: y, weekNumber: w } = getISOWeek(new Date())
    setCurrentPage(0)
    load(y, w)
  }, [load])

  const { start, end } = getWeekDateRange(year, weekNumber)

  const handleImageAdded = useCallback((image: ImageCard) => {
    setWeek(prev => prev ? { ...prev, images: [...prev.images, image] } : prev)
  }, [setWeek])

  const handleTermsAdded = useCallback((imageId: number, newTerms: Term[]) => {
    setWeek(prev => prev ? {
      ...prev,
      images: prev.images.map(img => img.id === imageId ? { ...img, terms: newTerms } : img),
    } : prev)
  }, [setWeek])

  const handleImageRemoved = useCallback((imageId: number) => {
    setWeek(prev => prev ? { ...prev, images: prev.images.filter(i => i.id !== imageId) } : prev)
  }, [setWeek])

  const handleTermRemoved = useCallback((termId: number) => {
    setWeek(prev => prev ? {
      ...prev,
      images: prev.images.map(img => ({ ...img, terms: img.terms.filter(t => t.id !== termId) })),
    } : prev)
  }, [setWeek])

  const { uploading, upload, remove: removeImage } = useImageUpload(
    year, weekNumber, handleImageAdded, handleTermsAdded, handleImageRemoved
  )
  useTerms(handleTermRemoved)

  const handleNoteChange = useCallback(async (note: string) => {
    setWeek(prev => prev ? { ...prev, note } : prev)
    await updateNote(year, weekNumber, note)
  }, [year, weekNumber, setWeek])

  const totalPages = week ? Math.max(1, Math.ceil(week.images.length / IMAGES_PER_PAGE)) : 1
  const pageImages = week ? week.images.slice(currentPage * IMAGES_PER_PAGE, (currentPage + 1) * IMAGES_PER_PAGE) : []
  const hasPrevPage = currentPage > 0
  const hasNextPage = currentPage < totalPages - 1

  function navPrev() {
    setDirection(-1)
    if (hasPrevPage) {
      setCurrentPage(prev => prev - 1)
    } else {
      const next = addWeeks(year, weekNumber, -1)
      setCurrentPage(0)
      load(next.year, next.weekNumber)
    }
  }

  function navNext() {
    setDirection(1)
    if (hasNextPage) {
      setCurrentPage(prev => prev + 1)
    } else {
      const next = addWeeks(year, weekNumber, 1)
      setCurrentPage(0)
      load(next.year, next.weekNumber)
    }
  }

  function getLastPageIndex(imageCount: number) {
    return Math.max(0, Math.ceil(imageCount / IMAGES_PER_PAGE) - 1)
  }

  async function navigateToWeek(y: number, w: number, page?: number | 'last') {
    setCalendarOpen(false)
    const sameWeek = y === year && w === weekNumber
    if (sameWeek && page !== 'last') return
    if (!sameWeek) {
      setDirection(y > year || (y === year && w > weekNumber) ? 1 : -1)
    }
    const data = sameWeek ? week : await load(y, w)
    if (!data) return
    if (page === 'last') {
      setCurrentPage(getLastPageIndex(data.images.length))
    }
  }

  if (loading || !week) {
    return (
      <div className="flex items-center justify-center h-screen bg-paper">
        <motion.div
          className="relative"
          style={{ width: 120, height: 160 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          {/* Stack of page edges */}
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="absolute inset-0"
              style={{
                backgroundColor: '#FAFAF7',
                border: '1px solid rgba(0,0,0,0.04)',
                left: `${i * 3}px`,
                top: `${i * -2}px`,
              }}
              animate={{
                rotateY: [0, -2, 0],
                x: [0, -2, 0],
              }}
              transition={{
                duration: 1.2,
                delay: i * 0.15,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}
          {/* Center page with flip animation */}
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              backgroundColor: '#FAFAF7',
              border: '1px solid rgba(0,0,0,0.06)',
              left: '9px',
              top: '-6px',
            }}
            animate={{
              rotateY: [0, -30, 0],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: [0.25, 1, 0.5, 1],
            }}
          >
            <span className="font-caveat text-base" style={{ color: 'var(--text-secondary)' }}>
              W{String(weekNumber).padStart(2, '0')}
            </span>
          </motion.div>
        </motion.div>
      </div>
    )
  }

  return (
    <DeskSurface>
      <div className="flex items-center justify-center w-full h-full" style={{ perspective: 1800 }}>
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={`${year}-${weekNumber}-${currentPage}`}
            custom={direction}
            variants={pageVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.55, ease: [0.25, 1, 0.5, 1] }}
            style={{
              transformOrigin: direction > 0 ? 'left center' : 'right center',
              backfaceVisibility: 'hidden',
            }}
          >
            <div style={{ transform: 'rotateY(-1deg) rotateX(0.5deg)' }}>
              <NotebookPage>
                <PageSurface pageNumber={weekNumber} />
                <BinderRings />
                <TodayBookmark
                  viewingYear={year}
                  viewingWeekNumber={weekNumber}
                  onNavigate={navigateToWeek}
                />
                <PageHeader
                  weekNumber={weekNumber}
                  start={start}
                  end={end}
                  onCalendarOpen={() => setCalendarOpen(true)}
                />
                <AnimatePresence>
                  {calendarOpen && (
                    <TearOffCalendar
                    initialYear={start.getFullYear()}
                    initialMonth={start.getMonth()}
                    viewingYear={year}
                    viewingWeekNumber={weekNumber}
                    onSelect={navigateToWeek}
                    onClose={() => setCalendarOpen(false)}
                    />
                  )}
                </AnimatePresence>
                <PageFooter
                  currentPage={currentPage}
                  totalPages={totalPages}
                  hasPrevPage={hasPrevPage}
                  hasNextPage={hasNextPage}
                />
                <CollageCanvas
                  images={pageImages}
                  note={week.note ?? ''}
                  uploading={uploading}
                  onUpload={(file) => upload(file, 1)}
                  onDeleteImage={removeImage}
                  onNoteChange={handleNoteChange}
                />
                <PageCorner side="left" onFlip={navPrev} />
                <PageCorner side="right" onFlip={navNext} />
              </NotebookPage>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </DeskSurface>
  )
}
