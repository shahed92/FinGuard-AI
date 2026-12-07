import { useEffect } from 'react'
import { HashRouter, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import Alerts from './pages/Alerts'
import KycCheck from './pages/KycCheck'
import LiveFeed from './pages/LiveFeed'
import Showcase from './pages/Showcase'
import { StoreProvider, useStore } from './state/store'

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function Shell() {
  const { alerts } = useStore()
  const open = alerts.filter((a) => a.status === 'open').length
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <NavLink to="/" className="brand">
            <span className="brand-mark" aria-hidden>◆</span>
            FinGuard AI
          </NavLink>
          <nav className="nav" aria-label="Main">
            <NavLink to="/" end>Research</NavLink>
            <NavLink to="/kyc">KYC check</NavLink>
            <NavLink to="/feed">Live feed</NavLink>
            <NavLink to="/alerts">
              Alerts {open > 0 && <span className="count">{open > 99 ? '99+' : open}</span>}
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="page">
        <ScrollTop />
        <Routes>
          <Route path="/" element={<Showcase />} />
          <Route path="/kyc" element={<KycCheck />} />
          <Route path="/feed" element={<LiveFeed />} />
          <Route path="/alerts" element={<Alerts />} />
          <Route path="*" element={<Showcase />} />
        </Routes>
      </main>
      <footer className="foot">
        Research showcase and interactive demo for Murad et al. (2024), JISEM 9(4s). Detection in the demo is simulated
        and all customer data is synthetic.
      </footer>
    </>
  )
}

export default function App() {
  return (
    <HashRouter>
      <StoreProvider>
        <Shell />
      </StoreProvider>
    </HashRouter>
  )
}
