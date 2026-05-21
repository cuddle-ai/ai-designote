import { seeded } from './seededLayout'

// 0 = empty cell (negative space for notebook page feel)
export const FRAME: number[][] = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9],
]

export const SLOTS_PER_FRAME = 9

export type AnchorType = 'tape' | 'pin' | 'clip'

export function getCardRotation(imageId: number): number {
  const rand = seeded(imageId * 7919)
  return (rand() - 0.5) * 3
}

export function getCardAnchor(imageId: number): AnchorType {
  const rand = seeded(imageId * 3571)
  const v = rand()
  if (v < 0.45) return 'tape'
  if (v < 0.75) return 'pin'
  return 'clip'
}
