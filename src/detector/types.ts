export type Modality = 'face' | 'id' | 'voice'

export interface Signal {
  name: string
  /** 0 (looks genuine) … 1 (looks synthetic) */
  value: number
  detail: string
}

export interface DetectionResult {
  modality: Modality
  /** 0–100 risk that the input is synthetic */
  score: number
  verdict: 'genuine' | 'review' | 'likely-deepfake'
  signals: Signal[]
  reasons: string[]
  latencyMs: number
  engine: string
}

/**
 * The single seam between the UI and detection.
 * Phase 1: SimulatedDetector. Phase 2: an ApiDetector that calls a FastAPI model
 * and returns the same shape, so no page has to change.
 */
export interface Detector {
  readonly name: string
  analyze(file: File, modality: Modality): Promise<DetectionResult>
  analyzeSample(modality: Modality, profile: 'genuine' | 'deepfake'): Promise<DetectionResult>
}

export function verdictFor(score: number): DetectionResult['verdict'] {
  if (score >= 70) return 'likely-deepfake'
  if (score >= 40) return 'review'
  return 'genuine'
}
