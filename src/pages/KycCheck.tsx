import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CapabilityTag, DemoBanner, Gauge, RiskPill, riskClass } from '../components/ui'
import { detector, verdictFor, type DetectionResult, type Modality } from '../detector'
import { useStore } from '../state/store'

const SLOTS: { modality: Modality; title: string; hint: string; accept: string }[] = [
  { modality: 'face', title: 'Selfie / liveness frame', hint: 'JPG or PNG of a face', accept: 'image/*' },
  { modality: 'id', title: 'ID document', hint: 'Photo of a driver’s licence or passport', accept: 'image/*' },
  { modality: 'voice', title: 'Voice sample', hint: 'WAV, MP3 or M4A, a few seconds of speech', accept: 'audio/*' },
]

const WEIGHTS: Record<Modality, number> = { face: 0.4, id: 0.3, voice: 0.3 }

interface SlotState {
  file?: File
  url?: string
  result?: DetectionResult
  busy?: boolean
  error?: string
}

export default function KycCheck() {
  const { addAlert } = useStore()
  const [slots, setSlots] = useState<Record<Modality, SlotState>>({ face: {}, id: {}, voice: {} })
  const [drag, setDrag] = useState<Modality | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const slotsRef = useRef(slots)
  useEffect(() => {
    slotsRef.current = slots
  }, [slots])
  useEffect(() => () => Object.values(slotsRef.current).forEach((s) => s.url && URL.revokeObjectURL(s.url)), [])

  const patch = (m: Modality, p: SlotState) => setSlots((s) => ({ ...s, [m]: { ...s[m], ...p } }))

  const runFile = async (m: Modality, file: File) => {
    const prev = slots[m].url
    if (prev) URL.revokeObjectURL(prev)
    patch(m, { file, url: URL.createObjectURL(file), busy: true, error: undefined, result: undefined })
    setSubmitted(false)
    try {
      patch(m, { result: await detector.analyze(file, m), busy: false })
    } catch (e) {
      patch(m, { busy: false, error: e instanceof Error ? e.message : 'Analysis failed' })
    }
  }

  const runSample = async (profile: 'genuine' | 'deepfake') => {
    setSubmitted(false)
    setSlots({ face: { busy: true }, id: { busy: true }, voice: { busy: true } })
    const results = await Promise.all(SLOTS.map((s) => detector.analyzeSample(s.modality, profile)))
    setSlots({ face: { result: results[0] }, id: { result: results[1] }, voice: { result: results[2] } })
  }

  const done = SLOTS.map((s) => slots[s.modality].result).filter(Boolean) as DetectionResult[]
  const wsum = done.reduce((a, r) => a + WEIGHTS[r.modality], 0)
  const combined = done.length ? Math.round(done.reduce((a, r) => a + r.score * WEIGHTS[r.modality], 0) / wsum) : 0
  // one strongly synthetic modality should not be averaged away
  const peak = done.length ? Math.max(...done.map((r) => r.score)) : 0
  const finalScore = Math.max(combined, peak >= 85 ? peak - 5 : 0)
  const verdict = verdictFor(finalScore)
  const totalLatency = done.reduce((a, r) => a + r.latencyMs, 0)

  const submit = () => {
    const reasons = done.flatMap((r) => (r.verdict === 'genuine' ? [] : r.reasons.map((x) => `${label(r.modality)}: ${x}`)))
    addAlert({
      id: `KYC-${Date.now().toString(36).toUpperCase()}`,
      time: Date.now(),
      source: 'KYC check',
      title: 'New account onboarding',
      customer: 'Applicant (demo upload)',
      score: finalScore,
      reasons: reasons.length ? reasons : ['All modalities consistent with a genuine applicant'],
      capabilities: ['Multimodal', 'Explainable'],
      status: 'open',
    })
    setSubmitted(true)
  }

  return (
    <>
      <DemoBanner>
        detection on this page is <b>simulated</b>. Your files stay in your browser and are never uploaded. A few real
        image and audio measurements feed a rule-based score; a trained model replaces it in Phase 2.
      </DemoBanner>

      <div className="page-head">
        <div className="row"><CapabilityTag cap="Multimodal" /><CapabilityTag cap="Explainable" /></div>
        <h1 style={{ marginTop: 10 }}>KYC deepfake check</h1>
        <p>
          A new customer opens an account remotely. The bank checks the selfie, the ID document and a voice sample
          separately, then combines them, as the paper’s <b>multimodal</b> capability (AMMDFC) describes. Each result
          lists the reasons behind it (<b>explainable</b>, XAIDDC).
        </p>
        <div className="row">
          <button className="btn" onClick={() => runSample('genuine')}>Load genuine applicant</button>
          <button className="btn" onClick={() => runSample('deepfake')}>Load deepfake applicant</button>
          <span className="small muted">or upload your own files below</span>
        </div>
      </div>

      <div className="grid grid-3">
        {SLOTS.map((s) => {
          const st = slots[s.modality]
          return (
            <div key={s.modality} className="card">
              <h3>{s.title}</h3>
              <label
                className={`dropzone ${drag === s.modality ? 'drag' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setDrag(s.modality) }}
                onDragLeave={() => setDrag(null)}
                onDrop={(e) => {
                  e.preventDefault()
                  setDrag(null)
                  const f = e.dataTransfer.files[0]
                  if (f) void runFile(s.modality, f)
                }}
              >
                <input type="file" accept={s.accept} onChange={(e) => { const f = e.target.files?.[0]; if (f) void runFile(s.modality, f); e.target.value = '' }} />
                {st.file ? <b>{st.file.name}</b> : <>Drop a file or <u>browse</u></>}
                <div className="small">{s.hint}</div>
              </label>

              {st.url && s.modality !== 'voice' && <img className="preview-img" src={st.url} alt="" style={{ marginTop: 12 }} />}
              {st.url && s.modality === 'voice' && <audio controls src={st.url} style={{ width: '100%', marginTop: 12 }} />}

              {st.busy && <p className="muted" style={{ marginTop: 12 }}>Analysing…</p>}
              {st.error && <p className="btn-bad" style={{ marginTop: 12 }}>{st.error}</p>}
              {st.result && <ResultView r={st.result} />}
            </div>
          )
        })}
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="row" style={{ alignItems: 'center', gap: 20 }}>
          <Gauge score={finalScore} size={96} />
          <div style={{ flex: 1, minWidth: 220 }}>
            <h2 style={{ marginBottom: 4 }}>
              Combined decision:{' '}
              {done.length === 0 ? <span className="muted">waiting for inputs</span> : (
                <span style={{ color: `var(--${riskClass(finalScore)})` }}>
                  {verdict === 'genuine' ? 'Approve' : verdict === 'review' ? 'Manual review' : 'Block & escalate'}
                </span>
              )}
            </h2>
            <p className="muted small" style={{ margin: 0 }}>
              {done.length}/3 modalities checked · weighted face 40%, ID 30%, voice 30%, and a single modality scoring 85+
              raises the overall risk · total processing {totalLatency} ms
            </p>
          </div>
          <button className="btn btn-primary" disabled={!done.length || submitted} onClick={submit}>
            {submitted ? 'Sent to analyst queue' : 'Send to analyst queue'}
          </button>
        </div>
        {submitted && (
          <p className="small" style={{ margin: '12px 0 0' }}>
            Added to the <Link to="/alerts">alerts queue</Link>, where an analyst can approve, escalate or block it.
          </p>
        )}
      </div>
    </>
  )
}

function label(m: Modality) {
  return m === 'face' ? 'Selfie' : m === 'id' ? 'ID' : 'Voice'
}

function ResultView({ r }: { r: DetectionResult }) {
  return (
    <div style={{ marginTop: 14 }}>
      <div className="gauge">
        <Gauge score={r.score} size={64} />
        <div>
          <RiskPill score={r.score} />
          <div className="small muted" style={{ marginTop: 4 }}>{r.latencyMs} ms · {r.engine}</div>
        </div>
      </div>
      <div className="small" style={{ marginTop: 12, fontWeight: 600 }}>Why</div>
      <ul className="reasons small">{r.reasons.map((x) => <li key={x}>{x}</li>)}</ul>
      <details style={{ marginTop: 8 }}>
        <summary className="small muted" style={{ cursor: 'pointer' }}>Signals</summary>
        <div className="stack" style={{ marginTop: 8 }}>
          {r.signals.map((s) => (
            <div key={s.name}>
              <div className="row small"><span>{s.name}</span><span className="spacer" /><span className="mono">{(s.value * 100).toFixed(0)}</span></div>
              <div className="bar"><span style={{ width: `${s.value * 100}%`, background: `var(--${riskClass(s.value * 100)})` }} /></div>
              <div className="small muted">{s.detail}</div>
            </div>
          ))}
        </div>
      </details>
    </div>
  )
}
