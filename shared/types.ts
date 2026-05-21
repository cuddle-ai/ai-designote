export interface Term {
  id: number
  imageId: number
  label: string
  description: string | null
  position: number
}

export interface ImageCard {
  id: number
  weekId: number
  dayOfWeek: number
  filePath: string
  position: number
  createdAt: string
  terms: Term[]
}

export interface Week {
  id: number
  year: number
  weekNumber: number
  note: string | null
  noteHeight: number
  images: ImageCard[]
}
