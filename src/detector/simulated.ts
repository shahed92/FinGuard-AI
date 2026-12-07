import type { DetectionResult, Detector, Modality, Signal } from './types'
import { verdictFor } from './types'

// SIMULATED detector. It measures a few real, cheap properties of the file
// (image sharpness, colour statistics, audio silence) but turns them into a
// risk score with hand-set rules and a seeded random component. It is a
// stand-in for a trained model and must never be presented as real detection.

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

async function seedFromFile(file: File): Promise<number> {
  const buf = await file.slice(0, 1 << 20).arrayBuffer()
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', buf))
  return (hash[0] << 24) | (hash[1] << 16) | (hash[2] << 8) | hash[3]
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v))

const REASONS: Record<Modality, string[]> = {
  face: [
    'Skin texture is unusually smooth around the cheeks and forehead',
    'Lighting on the face does not match the background',
    'Blending seam detected along the jaw line',
    'Eye reflections are inconsistent between left and right eye',
    'High-frequency noise pattern typical of GAN up-sampling',
  ],
  id: [
    'Portrait region has different compression level than the card',
    'Font spacing in the name field is irregular',
    'Hologram area shows no specular variation',
    'Face on the document has synthetic texture artefacts',
    'Edges of the photo show copy-paste halo',
  ],
  voice: [
    'Pitch contour is unnaturally flat across the phrase',
    'No breathing sounds between sentences',
    'Spectral artefacts above 7 kHz typical of neural vocoders',
    'Background noise floor is perfectly constant (studio-clean)',
    'Phoneme timing is too regular for natural speech',
  ],
}

const GENUINE_NOTES: Record<Modality, string> = {
  face: 'Natural skin texture, consistent lighting and reflections',
  id: 'Document layout, fonts and portrait compression are consistent',
  voice: 'Natural pitch variation, breathing and room noise present',
}

async function imageSignals(file: File): Promise<Signal[]> {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image()
      i.onload = () => res(i)
      i.onerror = () => rej(new Error('Could not read this image'))
      i.src = url
    })
    const size = 256
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!
    ctx.drawImage(img, 0, 0, size, size)
    const { data } = ctx.getImageData(0, 0, size, size)

    const gray = new Float32Array(size * size)
    let satSum = 0
    for (let p = 0, i = 0; p < gray.length; p++, i += 4) {
      const r = data[i], g = data[i + 1], b = data[i + 2]
      gray[p] = 0.299 * r + 0.587 * g + 0.114 * b
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b)
      satSum += mx === 0 ? 0 : (mx - mn) / mx
    }
    // Laplacian variance = sharpness / texture detail
    let sum = 0, sumSq = 0, n = 0
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const c = y * size + x
        const lap = 4 * gray[c] - gray[c - 1] - gray[c + 1] - gray[c - size] - gray[c + size]
        sum += lap
        sumSq += lap * lap
        n++
      }
    }
    const lapVar = sumSq / n - (sum / n) ** 2
    const sat = satSum / gray.length
    const smoothness = clamp01(1 - lapVar / 800)
    const satOdd = clamp01(Math.abs(sat - 0.3) / 0.4)
    return [
      { name: 'Texture smoothness', value: smoothness, detail: `Laplacian variance ${lapVar.toFixed(0)} (low = over-smooth)` },
      { name: 'Colour statistics', value: satOdd, detail: `Mean saturation ${(sat * 100).toFixed(0)}%` },
      { name: 'Resolution', value: img.naturalWidth < 300 ? 0.6 : 0.15, detail: `${img.naturalWidth}×${img.naturalHeight}px` },
    ]
  } finally {
    URL.revokeObjectURL(url)
  }
}

async function audioSignals(file: File): Promise<Signal[]> {
  const Ctx = window.AudioContext
  const ctx = new Ctx()
  try {
    const audio = await ctx.decodeAudioData(await file.arrayBuffer())
    const ch = audio.getChannelData(0)
    const frame = Math.max(1, Math.floor(audio.sampleRate * 0.02))
    let silent = 0, frames = 0
    const energies: number[] = []
    for (let i = 0; i + frame <= ch.length; i += frame) {
      let e = 0
      for (let j = i; j < i + frame; j++) e += ch[j] * ch[j]
      e = Math.sqrt(e / frame)
      energies.push(e)
      if (e < 0.01) silent++
      frames++
    }
    const silence = frames ? silent / frames : 0
    const mean = energies.reduce((a, b) => a + b, 0) / (energies.length || 1)
    const sd = Math.sqrt(energies.reduce((a, b) => a + (b - mean) ** 2, 0) / (energies.length || 1))
    const flatness = clamp01(1 - (mean ? sd / mean : 0))
    return [
      { name: 'Energy flatness', value: flatness, detail: `Loudness variation ${(mean ? (sd / mean) * 100 : 0).toFixed(0)}%` },
      { name: 'Pauses / breathing', value: clamp01(1 - silence * 3), detail: `${(silence * 100).toFixed(0)}% of frames near silence` },
      { name: 'Duration', value: audio.duration < 2 ? 0.55 : 0.15, detail: `${audio.duration.toFixed(1)} s` },
    ]
  } catch {
    throw new Error('Could not decode this audio file. Try WAV, MP3 or M4A.')
  } finally {
    void ctx.close()
  }
}

function build(modality: Modality, signals: Signal[], rand: () => number, bias: number, started: number): DetectionResult {
  const measured = signals.reduce((a, s) => a + s.value, 0) / (signals.length || 1)
  const modelGuess = rand()
  const raw = 0.35 * measured + 0.45 * modelGuess + 0.2 * bias
  const score = Math.round(clamp01(raw) * 100)
  const verdict = verdictFor(score)

  const pool = [...REASONS[modality]].sort(() => rand() - 0.5)
  const reasons =
    verdict === 'genuine'
      ? [GENUINE_NOTES[modality]]
      : pool.slice(0, verdict === 'likely-deepfake' ? 3 : 2)

  signals.push({ name: 'Simulated model output', value: modelGuess, detail: 'Placeholder for a trained classifier (Phase 2)' })

  return {
    modality,
    score,
    verdict,
    signals,
    reasons,
    latencyMs: Math.round(performance.now() - started + 40 + rand() * 60),
    engine: 'simulated-v1',
  }
}

function sampleSignals(modality: Modality, deepfake: boolean, rand: () => number): Signal[] {
  const base = deepfake ? 0.65 : 0.15
  const names: Record<Modality, string[]> = {
    face: ['Texture smoothness', 'Colour statistics', 'Resolution'],
    id: ['Texture smoothness', 'Colour statistics', 'Resolution'],
    voice: ['Energy flatness', 'Pauses / breathing', 'Duration'],
  }
  return names[modality].map((name) => ({
    name,
    value: clamp01(base + (rand() - 0.5) * 0.3),
    detail: 'Sample input',
  }))
}

export class SimulatedDetector implements Detector {
  readonly name = 'Simulated detector (demo)'

  async analyze(file: File, modality: Modality): Promise<DetectionResult> {
    const started = performance.now()
    const rand = mulberry32(await seedFromFile(file))
    const signals = modality === 'voice' ? await audioSignals(file) : await imageSignals(file)
    return build(modality, signals, rand, 0.4, started)
  }

  async analyzeSample(modality: Modality, profile: 'genuine' | 'deepfake'): Promise<DetectionResult> {
    const started = performance.now()
    const rand = mulberry32(profile === 'deepfake' ? 0xdeadbeef + modality.length : 0x1234 + modality.length)
    await new Promise((r) => setTimeout(r, 350))
    const fake = profile === 'deepfake'
    const result = build(modality, sampleSignals(modality, fake, rand), () => (fake ? 0.85 : 0.1), fake ? 1 : 0, started)
    return result
  }
}
