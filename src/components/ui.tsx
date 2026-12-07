import type { ReactNode } from 'react'
import type { Capability } from '../state/store'

export function DemoBanner({ children }: { children?: ReactNode }) {
  return (
    <div className="demo-banner" role="note">
      <b>Demo:</b>{' '}
      {children ?? 'detection here is simulated and all customers and transactions are synthetic. It shows how the capabilities studied in the paper fit into a bank workflow; it is not a real deepfake detector.'}
    </div>
  )
}

export function riskClass(score: number) {
  return score >= 70 ? 'bad' : score >= 40 ? 'warn' : 'ok'
}

export function RiskPill({ score }: { score: number }) {
  const c = riskClass(score)
  const label = c === 'bad' ? 'High risk' : c === 'warn' ? 'Review' : 'Low risk'
  return (
    <span className={`pill pill-${c}`}>
      {label} · {score}
    </span>
  )
}

const CAP_CLASS: Record<Capability, string> = { Multimodal: 'mm', 'Real-time': 'rt', Explainable: 'xai' }
const CAP_CODE: Record<Capability, string> = { Multimodal: 'AMMDFC', 'Real-time': 'ARTDDC', Explainable: 'XAIDDC' }

export function CapabilityTag({ cap }: { cap: Capability }) {
  return (
    <span className={`pill pill-${CAP_CLASS[cap]}`} title={`Maps to construct ${CAP_CODE[cap]} in the paper`}>
      {cap}
    </span>
  )
}

export function Gauge({ score, size = 84 }: { score: number; size?: number }) {
  const r = size / 2 - 7
  const c = 2 * Math.PI * r
  const color = `var(--${riskClass(score)})`
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Risk score ${score} of 100`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-2)" strokeWidth="8" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={`${(score / 100) * c} ${c}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ transition: 'stroke-dasharray .6s ease' }}
      />
      <text x="50%" y="53%" textAnchor="middle" dominantBaseline="middle" fontSize={size / 3.6} fontWeight="700" fill="var(--text)">
        {score}
      </text>
    </svg>
  )
}

export function Stat({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div className="card stat">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  )
}
