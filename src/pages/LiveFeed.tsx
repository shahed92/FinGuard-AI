import { Link } from 'react-router-dom'
import { CapabilityTag, DemoBanner, RiskPill, Stat } from '../components/ui'
import { useStore } from '../state/store'

const fmtTime = (t: number) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
const fmtUsd = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })

export default function LiveFeed() {
  const { events, running, setRunning, processed, flagged, latencyTotal, flagAt } = useStore()
  const avg = processed ? Math.round(latencyTotal / processed) : 0

  return (
    <>
      <DemoBanner />
      <div className="page-head">
        <div className="row"><CapabilityTag cap="Real-time" /><CapabilityTag cap="Explainable" /></div>
        <h1 style={{ marginTop: 10 }}>Real-time risk feed</h1>
        <p>
          Logins, transfers, voice authentication and video-KYC sessions are scored as they happen, before money moves.
          In the paper, <b>real-time detection</b> (ARTDDC) had the strongest effect on both detection effectiveness and
          resilience. Anything scoring {flagAt}+ goes to the <Link to="/alerts">alerts queue</Link> with its reasons.
        </p>
      </div>

      <div className="grid grid-4">
        <Stat value={processed} label="Events scored" />
        <Stat value={flagged} label="Flagged for review" />
        <Stat value={processed ? `${((flagged / processed) * 100).toFixed(1)}%` : '–'} label="Flag rate" />
        <Stat value={`${avg} ms`} label="Average scoring latency" />
      </div>

      <div className="card" style={{ marginTop: 16, padding: 0 }}>
        <div className="row" style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
          <span className={`live-dot ${running ? '' : 'off'}`} />
          <b>{running ? 'Live' : 'Paused'}</b>
          <span className="spacer" />
          <button className="btn btn-sm" onClick={() => setRunning(!running)}>{running ? 'Pause' : 'Resume'}</button>
        </div>
        {events.length === 0 && <p className="muted" style={{ padding: 16, margin: 0 }}>Waiting for the first event…</p>}
        {events.map((e, i) => (
          <div key={e.id} className={`feed-row ${e.score >= flagAt ? 'flag' : ''} ${i === 0 ? 'new' : ''}`}>
            <div className="when mono small muted">{fmtTime(e.time)}</div>
            <div>
              <div>
                <b>{e.kind}</b> · {e.customer}
                {e.amount !== undefined && <> · {fmtUsd(e.amount)}</>}
              </div>
              <div className="meta">
                {e.channel} · {e.device} · {e.location} · {e.latencyMs} ms
              </div>
              {e.reasons.length > 0 && (
                <ul className="reasons small" style={{ color: 'var(--bad)' }}>
                  {e.reasons.map((r) => <li key={r}>{r}</li>)}
                </ul>
              )}
            </div>
            <RiskPill score={e.score} />
          </div>
        ))}
      </div>
    </>
  )
}
