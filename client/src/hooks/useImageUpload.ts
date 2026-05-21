import { useState, useCallback } from 'react'
import type { ImageCard, Term } from '@shared/types'
import { uploadImage, analyzeImage, deleteImage } from '../lib/api'

export function useImageUpload(
  year: number,
  weekNumber: number,
  onImageAdded: (image: ImageCard) => void,
  onTermsAdded: (imageId: number, terms: Term[]) => void,
  onImageRemoved: (imageId: number) => void,
) {
  const [uploading, setUploading] = useState(false)
  const [analyzing, setAnalyzing] = useState<Set<number>>(new Set())

  const upload = useCallback(async (file: File, dayOfWeek: number) => {
    setUploading(true)
    const image = await uploadImage(file, year, weekNumber, dayOfWeek)
    onImageAdded(image)
    setUploading(false)

    setAnalyzing(prev => new Set(prev).add(image.id))
    try {
      const terms = await analyzeImage(image.id)
      onTermsAdded(image.id, terms)
    } catch {
      // 分析失败，前端显示重试按钮
    } finally {
      setAnalyzing(prev => {
        const next = new Set(prev)
        next.delete(image.id)
        return next
      })
    }
  }, [year, weekNumber, onImageAdded, onTermsAdded])

  const remove = useCallback(async (imageId: number) => {
    await deleteImage(imageId)
    onImageRemoved(imageId)
  }, [onImageRemoved])

  const isAnalyzing = useCallback((imageId: number) => analyzing.has(imageId), [analyzing])

  return { uploading, upload, remove, isAnalyzing }
}
