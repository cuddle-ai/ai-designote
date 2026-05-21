import { useState, useCallback } from 'react'
import { AnimatePresence } from 'framer-motion'
import { FrameInfiniteGrid } from '@egjs/react-infinitegrid'
import type { ImageCard } from '@shared/types'
import { PolaroidCard } from './cards/PolaroidCard'
import { CardFlipOverlay } from './CardFlipOverlay'
import { InlineNoteArea } from './InlineNoteArea'
import { FRAME, getCardRotation, getCardAnchor } from '../lib/slotConfig'

interface Props {
  images: ImageCard[]
  note: string
  uploading: boolean
  onUpload: (file: File) => void
  onDeleteImage: (id: number) => void
  onNoteChange: (note: string) => void
}

export function CollageCanvas({
  images, note, uploading, onUpload, onDeleteImage, onNoteChange,
}: Props) {
  const [draggingOver, setDraggingOver] = useState(false)
  const [flippedImage, setFlippedImage] = useState<ImageCard | null>(null)

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDraggingOver(false)
    const file = e.dataTransfer.files[0]
    if (file?.type.startsWith('image/')) onUpload(file)
  }, [onUpload])

  return (
    <>
      <div
        className="absolute overflow-hidden"
        style={{
          top: 0,
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 1,
          cursor: uploading ? 'wait' : 'default',
        }}
        onDragOver={(e) => { e.preventDefault(); setDraggingOver(true) }}
        onDragLeave={() => setDraggingOver(false)}
        onDrop={handleDrop}
      >
        {draggingOver && (
          <div
            className="absolute inset-0 z-40 pointer-events-none"
            style={{ border: '2px dashed var(--accent-brown)', backgroundColor: 'rgba(139,115,85,0.06)' }}
          />
        )}

        {/* Content area — offset from top for header, from bottom for footer */}
        <div
          className="absolute overflow-hidden"
          style={{
            top: '80px',
            bottom: '40px',
            left: '60px',
            right: '24px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Card grid */}
          <div className="flex-1">
            <FrameInfiniteGrid gap={16} frame={FRAME}>
              {images.map((img) => {
                const rotation = getCardRotation(img.id)
                const anchor = getCardAnchor(img.id)
                return (
                  <div key={img.id} className="overflow-hidden">
                    <PolaroidCard
                      image={img}
                      rotation={rotation}
                      anchor={anchor}
                      onClick={() => setFlippedImage(img)}
                      onDelete={() => onDeleteImage(img.id)}
                    />
                  </div>
                )
              })}
            </FrameInfiniteGrid>
          </div>

          {/* Inline note at bottom of content */}
          <div style={{ marginTop: 12, borderTop: '1px solid var(--border-muted)', paddingTop: 8 }}>
            <InlineNoteArea note={note} onChange={onNoteChange} />
          </div>
        </div>
      </div>

      <AnimatePresence>
        {flippedImage && (
          <CardFlipOverlay image={flippedImage} onClose={() => setFlippedImage(null)} />
        )}
      </AnimatePresence>
    </>
  )
}
