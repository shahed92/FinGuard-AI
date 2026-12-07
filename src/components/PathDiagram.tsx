import { useState } from 'react'
import { constructs, paths, type ConstructId, type PathResult } from '../data/paper'

interface Box { x: number; y: number; w: number; h: number; color: string }

const W = 170, H = 74
const boxes: Record<ConstructId, Box> = {
  AMMDFC: { x: 10, y: 40, w: W, h: H, color: 'var(--c-mm)' },
  ARTDDC: { x: 10, y: 178, w: W, h: H, color: 'var(--c-rt)' },
  XAIDDC: { x: 10, y: 316, w: W, h: H, color: 'var(--c-xai)' },
  DTDE: { x: 300, y: 14, w: W, h: H, color: 'var(--c-dtde)' },
  DBFCR: { x: 580, y: 246, w: W, h: H, color: 'var(--c-dbfcr)' },
}

const center = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 })

/** Point where the segment from the box centre towards (tx, ty) leaves the box. */
function exitPoint(b: Box, tx: number, ty: number) {
  const c = center(b)
  const dx = tx - c.x, dy = ty - c.y
  const sx = dx === 0 ? Infinity : b.w / 2 / Math.abs(dx)
  const sy = dy === 0 ? Infinity : b.h / 2 / Math.abs(dy)
  const s = Math.min(sx, sy)
  return { x: c.x + dx * s, y: c.y + dy * s }
}

function geometry(p: PathResult) {
  const a = boxes[p.from], b = boxes[p.to]
  const ca = center(a), cb = center(b)
  const start = exitPoint(a, cb.x, cb.y)
  const end = exitPoint(b, ca.x, ca.y)
  // pull the end back a little so the arrowhead sits outside the box
  const len = Math.hypot(end.x - start.x, end.y - start.y)
  const ex = end.x - ((end.x - start.x) / len) * 4
  const ey = end.y - ((end.y - start.y) / len) * 4
  const t = p.to === 'DTDE' ? 0.5 : p.from === 'DTDE' ? 0.5 : 0.72
  return { x1: start.x, y1: start.y, x2: ex, y2: ey, lx: start.x + (ex - start.x) * t, ly: start.y + (ey - start.y) * t }
}

export function PathDiagram() {
  const [sel, setSel] = useState<string>('H5')
  const [hover, setHover] = useState<string | null>(null)
  const active = hover ?? sel
  const cur = paths.find((p) => p.id === active)!

  return (
    <div className="diagram-wrap">
      <div className="card diagram">
        <svg viewBox="0 0 760 400" role="img" aria-label="Structural model: three AI capabilities affect detection effectiveness and fraud resilience">
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="var(--muted)" />
            </marker>
            <marker id="arrow-on" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="var(--accent)" />
            </marker>
          </defs>

          {paths.map((p) => {
            const g = geometry(p)
            const on = p.id === active
            return (
              <g
                key={p.id}
                className="edge"
                opacity={on ? 1 : 0.45}
                onMouseEnter={() => setHover(p.id)}
                onMouseLeave={() => setHover(null)}
                onClick={() => setSel(p.id)}
                tabIndex={0}
                role="button"
                aria-label={`${p.id}: ${p.from} to ${p.to}, beta ${p.beta}`}
                onFocus={() => setHover(p.id)}
                onBlur={() => setHover(null)}
              >
                <line x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} stroke="transparent" strokeWidth={18} />
                <line
                  x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2}
                  stroke={on ? 'var(--accent)' : 'var(--muted)'}
                  strokeWidth={1 + p.beta * 9}
                  markerEnd={on ? 'url(#arrow-on)' : 'url(#arrow)'}
                />
                <g transform={`translate(${g.lx}, ${g.ly})`}>
                  <rect x={-24} y={-11} width={48} height={22} rx={6} fill="var(--surface)" stroke={on ? 'var(--accent)' : 'var(--border)'} />
                  <text textAnchor="middle" dominantBaseline="central" fontSize="12" fontWeight="600" fill={on ? 'var(--accent)' : 'var(--text)'}>
                    {p.beta.toFixed(3)}
                  </text>
                </g>
              </g>
            )
          })}

          {(Object.keys(boxes) as ConstructId[]).map((id) => {
            const b = boxes[id]
            const c = constructs[id]
            return (
              <g key={id} className="node">
                <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={12} fill="var(--surface)" stroke={b.color} />
                <rect x={b.x} y={b.y} width={6} height={b.h} rx={3} fill={b.color} />
                <text x={b.x + 18} y={b.y + 26} fontSize="15" fontWeight="700" fill="var(--text)">{id}</text>
                <text x={b.x + 18} y={b.y + 45} fontSize="12" fill="var(--muted)">{c.short}</text>
                {(id === 'DTDE' || id === 'DBFCR') && (
                  <text x={b.x + 18} y={b.y + 63} fontSize="12" fontWeight="600" fill={b.color}>
                    R² = {id === 'DTDE' ? '0.542' : '0.640'}
                  </text>
                )}
              </g>
            )
          })}
        </svg>
        <p className="small muted" style={{ margin: '8px 4px 0' }}>
          Arrow thickness shows β. Hover or tap a path to see its statistics.
        </p>
      </div>

      <div className="card" aria-live="polite">
        <div className="row" style={{ marginBottom: 8 }}>
          <span className="pill pill-neutral">{cur.id}</span>
          <span className="pill pill-ok">Accepted</span>
        </div>
        <h3 style={{ marginBottom: 4 }}>
          {cur.from} → {cur.to}
        </h3>
        <p className="small muted">
          {constructs[cur.from].name} → {constructs[cur.to].name}
        </p>
        <table>
          <tbody>
            <tr><td>Path coefficient β</td><td><b>{cur.beta.toFixed(3)}</b></td></tr>
            <tr><td>t-value</td><td>{cur.t.toFixed(3)}</td></tr>
            <tr><td>p-value</td><td>&lt; 0.001</td></tr>
            <tr><td>95% CI</td><td>[{cur.ci[0].toFixed(3)}, {cur.ci[1].toFixed(3)}]</td></tr>
            <tr><td>Effect size f²</td><td>{cur.f2.toFixed(3)} ({cur.effect})</td></tr>
          </tbody>
        </table>
        {cur.id === 'H7' && (
          <p className="small muted" style={{ marginTop: 10, marginBottom: 0 }}>
            As published, the lower CI bound equals β; this may be a typesetting issue in Table 7.
          </p>
        )}
      </div>
    </div>
  )
}
