import { useMemo } from 'react'
import { computeVerdict } from '../api/validators'

export function useVerdict(judge) {
  return useMemo(() => computeVerdict(judge), [judge])
}
