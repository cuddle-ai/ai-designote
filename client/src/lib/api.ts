import type { Week, ImageCard, Term } from '@shared/types'

export async function fetchWeek(year: number, weekNumber: number): Promise<Week> {
  const res = await fetch(`/api/weeks/${year}/${weekNumber}`)
  return res.json()
}

export async function updateNote(year: number, weekNumber: number, note: string): Promise<Week> {
  const res = await fetch(`/api/weeks/${year}/${weekNumber}/note`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ note }),
  })
  return res.json()
}

export async function updateNoteHeight(year: number, weekNumber: number, noteHeight: number): Promise<Week> {
  const res = await fetch(`/api/weeks/${year}/${weekNumber}/height`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ noteHeight }),
  })
  return res.json()
}

export async function uploadImage(file: File, year: number, weekNumber: number, dayOfWeek: number): Promise<ImageCard> {
  const form = new FormData()
  form.append('image', file)
  form.append('year', String(year))
  form.append('week', String(weekNumber))
  form.append('dayOfWeek', String(dayOfWeek))
  const res = await fetch('/api/images/upload', { method: 'POST', body: form })
  return res.json()
}

export async function analyzeImage(imageId: number): Promise<Term[]> {
  const res = await fetch(`/api/images/${imageId}/analyze`, { method: 'POST' })
  if (!res.ok) throw new Error(`Analysis failed: ${res.status}`)
  return res.json()
}

export async function deleteImage(imageId: number): Promise<void> {
  await fetch(`/api/images/${imageId}`, { method: 'DELETE' })
}

export async function deleteTerm(termId: number): Promise<void> {
  await fetch(`/api/terms/${termId}`, { method: 'DELETE' })
}
