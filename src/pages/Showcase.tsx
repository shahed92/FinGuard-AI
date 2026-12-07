import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PathDiagram } from '../components/PathDiagram'
import { Stat } from '../components/ui'
import { bibtex, constructs, fit, mediation, paper, paths } from '../data/paper'

const capColor = { AMMDFC: 'var(--c-mm)', ARTDDC: 'var(--c-rt)', XAIDDC: 'var(--c-xai)' } as const

export default function Showcase() {
  const [copied, setCopied] = useState(false)
  const maxTotal = Math.max(...mediation.map((m) => m.total))

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(bibtex)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <>
      <section className="hero">
        <div className="kicker">Research · {paper.journal} · {paper.year}</div>
        <h1 style={{ maxWidth: 900, marginTop: 8 }}>{paper.title}</h1>
        <p className="authors">
          {paper.authors.map((a, i) => (
            <span key={a}>
              {a === 'Shahed Ahmed Chowdhury' ? <b>{a}</b> : a}
              {i < paper.authors.length - 1 ? ', ' : ''}
            </span>
          ))}
        </p>
        <div className="row" style={{ marginTop: 16 }}>
          <a className="btn btn-primary" href={paper.url} target="_blank" rel="noreferrer">Read the paper</a>
          <Link className="btn" to="/kyc">Try the demo</Link>
          <a className="btn" href="#cite">Cite</a>
        </div>
      </section>

      <div className="grid grid-4" style={{ marginTop: 28 }}>
        <Stat value={paper.sample} label="Banking & security professionals surveyed" />
        <Stat value="10 / 10" label="Hypotheses supported (p < 0.001)" />
        <Stat value={`${(fit.r2.DBFCR * 100).toFixed(1)}%`} label="Variance in fraud & cyber resilience explained" />
        <Stat value="0.496" label="Total effect of real-time detection, the strongest" />
      </div>

      <section className="section">
        <h2>The problem</h2>
        <div className="grid grid-2">
          <div className="card">
            <p>
              Generative AI makes it cheap to fake a face on a video-KYC call, clone a customer’s voice for a call-centre
              password reset, or build a synthetic identity from forged documents. Each one targets the moments where a
              bank decides <i>who</i> it is talking to.
            </p>
            <p style={{ marginBottom: 0 }}>
              The study asks which AI detection capabilities actually make U.S. digital banks more resilient to this kind
              of fraud, and through what mechanism.
            </p>
          </div>
          <div className="card">
            <h3>Method</h3>
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              <li>Quantitative, cross-sectional survey of {paper.sample} bankers, cyber, fraud, risk, IT and digital-finance professionals</li>
              <li>Five constructs, six reflective items each</li>
              <li>PLS-SEM in {paper.software}, {paper.bootstrap.toLocaleString()} bootstrap resamples</li>
              <li>Measurement model: α 0.942–0.965, CR 0.954–0.971, AVE 0.775–0.850</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section">
        <h2>The research model</h2>
        <p className="lede">
          Three AI capabilities are linked to fraud and cybersecurity resilience directly, and indirectly through
          deepfake threat detection effectiveness.
        </p>
        <PathDiagram />
      </section>

      <section className="section">
        <h2>Direct effects</h2>
        <p className="lede">Table 7: all seven direct paths are positive and significant.</p>
        <div className="card table-wrap">
          <table>
            <thead>
              <tr><th>Hyp.</th><th>Path</th><th>β</th><th>t</th><th>95% CI</th><th>f²</th><th>Result</th></tr>
            </thead>
            <tbody>
              {paths.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{p.from} → {p.to}</td>
                  <td><b>{p.beta.toFixed(3)}</b></td>
                  <td>{p.t.toFixed(3)}</td>
                  <td>[{p.ci[0].toFixed(3)}, {p.ci[1].toFixed(3)}]</td>
                  <td>{p.f2.toFixed(3)} <span className="muted small">{p.effect}</span></td>
                  <td><span className="pill pill-ok">Accepted</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section">
        <h2>Mediation through detection effectiveness</h2>
        <p className="lede">
          Table 8: every capability works partly through better detection (DTDE). The bars split each total effect into
          its direct part and the part that runs through DTDE.
        </p>
        <div className="card stack">
          {mediation.map((m) => (
            <div key={m.id}>
              <div className="row" style={{ marginBottom: 6 }}>
                <b>{constructs[m.from].short}</b>
                <span className="muted small">{m.from} · {m.id}</span>
                <span className="spacer" />
                <span className="small">total β <b>{m.total.toFixed(3)}</b> · VAF <b>{m.vaf.toFixed(1)}%</b></span>
              </div>
              <div className="bar" style={{ height: 18, width: `${(m.total / maxTotal) * 100}%` }}>
                <span style={{ width: `${(m.direct / m.total) * 100}%`, background: capColor[m.from as keyof typeof capColor] }} title={`Direct ${m.direct}`} />
                <span style={{ width: `${(m.indirect / m.total) * 100}%`, background: 'var(--c-dtde)', opacity: 0.55 }} title={`Indirect via DTDE ${m.indirect}`} />
              </div>
              <div className="small muted" style={{ marginTop: 4 }}>
                direct {m.direct.toFixed(3)} + indirect {m.indirect.toFixed(3)} (t = {m.t.toFixed(2)}) · partial mediation
              </div>
            </div>
          ))}
          <p className="small muted" style={{ margin: 0 }}>
            Real-time detection has the largest total effect; explainable AI relies most on detection effectiveness
            (40% of its effect is mediated).
          </p>
        </div>
      </section>

      <section className="section">
        <h2>Model quality</h2>
        <div className="grid grid-4">
          <Stat value={fit.r2.DBFCR.toFixed(3)} label="R² resilience (DBFCR)" />
          <Stat value={fit.r2.DTDE.toFixed(3)} label="R² detection effectiveness (DTDE)" />
          <Stat value={`${fit.q2.DBFCR.toFixed(3)} / ${fit.q2.DTDE.toFixed(3)}`} label="Q² predict (DBFCR / DTDE)" />
          <Stat value={`${fit.srmr} · ${fit.nfi}`} label="SRMR · NFI" />
        </div>
      </section>

      <section className="section">
        <h2>What it means for banks</h2>
        <div className="grid grid-3">
          <div className="card">
            <span className="pill pill-rt">Real-time</span>
            <h3 style={{ marginTop: 10 }}>Detect during the session</h3>
            <p className="muted" style={{ marginBottom: 0 }}>Strongest driver of both detection effectiveness and resilience. Catch a cloned voice before the transfer goes through, not in a weekly report.</p>
          </div>
          <div className="card">
            <span className="pill pill-mm">Multimodal</span>
            <h3 style={{ marginTop: 10 }}>Check face, voice and documents together</h3>
            <p className="muted" style={{ marginBottom: 0 }}>Attackers combine channels; a single-signal check is easier to fool than one that cross-checks several.</p>
          </div>
          <div className="card">
            <span className="pill pill-xai">Explainable</span>
            <h3 style={{ marginTop: 10 }}>Show analysts why</h3>
            <p className="muted" style={{ marginBottom: 0 }}>Reasons an analyst can act on build trust and speed up decisions, with humans kept in the loop.</p>
          </div>
        </div>
        <p style={{ marginTop: 16 }}>
          <Link to="/kyc">See these three capabilities in the interactive demo →</Link>
        </p>
      </section>

      <section className="section">
        <h2>Theoretical lens</h2>
        <div className="grid grid-2">
          {paper.theories.map((t) => (
            <div key={t.name} className="card">
              <h3>{t.name}</h3>
              <p className="muted" style={{ margin: 0 }}>{t.note}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>Limitations and next steps</h2>
        <div className="grid grid-2">
          <div className="card">
            <h3>Limitations</h3>
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {paper.limitations.map((l) => <li key={l}>{l}</li>)}
            </ul>
          </div>
          <div className="card">
            <h3>Future research</h3>
            <ul style={{ paddingLeft: 18 }}>
              {paper.futureWork.map((l) => <li key={l}>{l}</li>)}
            </ul>
            <p className="small muted" style={{ margin: 0 }}>
              This app’s detector is built behind one interface so a trained model can replace the simulation and be
              measured on real attack datasets, which is the experiment the paper calls for.
            </p>
          </div>
        </div>
      </section>

      <section className="section" id="cite">
        <h2>Cite this work</h2>
        <div className="card">
          <p>
            Murad, M. H. R., Tutul, K. H., Rahman, M. A., Bhuiyan, R. H., Islam, S., Islam, F. A., Mahmood, M. M., &amp;
            Chowdhury, S. A. ({paper.year}). {paper.title}. <i>{paper.journal}</i>, <i>{paper.volume}</i>({paper.issue}),{' '}
            {paper.pages}.
          </p>
          <pre className="cite">{bibtex}</pre>
          <div className="row" style={{ marginTop: 12 }}>
            <button className="btn" onClick={copy}>{copied ? 'Copied' : 'Copy BibTeX'}</button>
          </div>
        </div>
      </section>
    </>
  )
}
