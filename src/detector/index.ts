import { SimulatedDetector } from './simulated'
import type { Detector } from './types'

// Phase 2: replace with `new ApiDetector(import.meta.env.VITE_DETECTOR_URL)`.
export const detector: Detector = new SimulatedDetector()

export * from './types'
