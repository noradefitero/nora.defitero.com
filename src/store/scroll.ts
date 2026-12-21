import { atom } from 'nanostores'
import type { ScrollSmoother } from 'gsap/ScrollSmoother'

export interface ScrollState {
  smoother: ScrollSmoother | undefined
  scrollTop: number
}

export const scroll = atom<ScrollState>({
  smoother: undefined,
  scrollTop: 0,
})
