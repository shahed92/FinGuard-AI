import { useState } from 'react'
import { CapabilityTag, DemoBanner, RiskPill } from '../components/ui'
import { useStore, type AlertStatus } from '../state/store'

const FILTERS: { key: AlertStatus | 'all'; label: string }[] = [
  { key: 'open', label: 'Open' },
  { key: 'escalated', label: 'Escalated' },
  { key: 'blocked', label: 'Blocked' },
  { key: 'approved', label: 'Approved' },
  { key: 'all', label: 'All' },
]

const STATUS_PILL: Record<AlertStatus, string> = {
  open: 'pill-neutral',
  approved: 'pill-ok',
  escalated: 'pill-warn',
  blocked: 'pill-bad',
}

export default function Alerts() {
  const { alerts, setStatus } = useStore()
  const [filter, setFilter] = useState<AlertStatus | 'all'>('open')
  const shown = filter === 'all' ? alerts : alerts.filter((a) => a.status === filter)
  const count = (k: AlertStatus | 'all') => (k === 'all' ? alerts.length : alerts.filter((a) => a.status === k).length)

  return (
    <>
      <DemoBanner />
      <div className="page-head">
        <div className="row"><CapabilityTag cap="Explainable" /></div>
        <h1 style={{ marginTop: 10 }}>Analyst alerts queue</h1>
        <p>
          Every alert explains why it fired, so a fraud analyst can decide quickly and stay accountable for the decision.
          The paper found that <b>explainable AI</b> (XAIDDC) depends on better detection more than the other two capabilities: 40% of its effect
          on resilience runs through detection effectiveness. Keeping a human in
          the loop is one of the paper’s recommendations.
        </p>
      </div>

      <div className="tabs" role="tablist">
        {FILTERS.map((f) => (
          <button key={f.key} role="tab" aria-selected={filter === f.key} className={filter === f.key ? 'on' : ''} onClick={() => setFilter(f.key)}>
            {f.label} ({count(f.key)})
          </button>
        ))}
      </div>

      {shown.length === 0 && (
        <div className="card muted">
          No {filter === 'all' ? '' : filter} alerts yet. Flagged events from the live feed and submitted KYC checks appear here.
        </div>
      )}

      <div className="stack">
        {shown.map((a) => (
          <div key={a.id} className="card">
            <div className="row">
              <RiskPill score={a.score} />
              <b>{a.title}</b>
              <span className="muted small">· {a.customer}</span>
              <span className="spacer" />
              <span className={`pill ${STATUS_PILL[a.status]}`}>{a.status}</span>
            </div>
            <div className="row small muted" style={{ marginTop: 6 }}>
              <span className="mono">{a.id}</span>
              <span>· {a.source}</span>
              <span>· {new Date(a.time).toLocaleTimeString()}</span>
              {a.capabilities.map((c) => <CapabilityTag key={c} cap={c} />)}
            </div>
            <div className="small" style={{ marginTop: 10, fontWeight: 600 }}>Why it was flagged</div>
            <ul className="reasons small">{a.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
            <div className="row" style={{ marginTop: 12 }}>
              <button className="btn btn-sm btn-ok" disabled={a.status === 'approved'} onClick={() => setStatus(a.id, 'approved')}>Approve</button>
              <button className="btn btn-sm btn-warn" disabled={a.status === 'escalated'} onClick={() => setStatus(a.id, 'escalated')}>Escalate</button>
              <button className="btn btn-sm btn-bad" disabled={a.status === 'blocked'} onClick={() => setStatus(a.id, 'blocked')}>Block</button>
              {a.status !== 'open' && <button className="btn btn-sm" onClick={() => setStatus(a.id, 'open')}>Reopen</button>}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
