import { useCallback } from 'react'
import type { Term } from '@shared/types'
import { deleteTerm } from '../lib/api'

export function useTerms(
  onTermRemoved: (termId: number) => void,
) {
  const remove = useCallback(async (termId: number) => {
    await deleteTerm(termId)
    onTermRemoved(termId)
  }, [onTermRemoved])

  return { removeTerm: remove }
}
