import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react'
import type { ReactNode } from 'react'
import { makeEvent, type FeedEvent } from './feed'

export type Capability = 'Multimodal' | 'Real-time' | 'Explainable'
export type AlertStatus = 'open' | 'approved' | 'escalated' | 'blocked'

export interface Alert {
  id: string
  time: number
  source: 'KYC check' | 'Live feed'
  title: string
  customer: string
  score: number
  reasons: string[]
  capabilities: Capability[]
  status: AlertStatus
}

interface State {
  events: FeedEvent[]
  alerts: Alert[]
  running: boolean
  processed: number
  flagged: number
  latencyTotal: number
}

type Action =
  | { type: 'event'; event: FeedEvent }
  | { type: 'alert'; alert: Alert }
  | { type: 'status'; id: string; status: AlertStatus }
  | { type: 'running'; running: boolean }

const FLAG_AT = 70

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'event': {
      const e = a.event
      const flagged = e.score >= FLAG_AT
      const alerts = flagged
        ? [
            {
              id: e.id,
              time: e.time,
              source: 'Live feed' as const,
              title: `${e.kind} flagged`,
              customer: e.customer,
              score: e.score,
              reasons: e.reasons,
              capabilities: ['Real-time', 'Explainable'] as Capability[],
              status: 'open' as const,
            },
            ...s.alerts,
          ].slice(0, 200)
        : s.alerts
      return {
        ...s,
        events: [e, ...s.events].slice(0, 60),
        alerts,
        processed: s.processed + 1,
        flagged: s.flagged + (flagged ? 1 : 0),
        latencyTotal: s.latencyTotal + e.latencyMs,
      }
    }
    case 'alert':
      return { ...s, alerts: [a.alert, ...s.alerts].slice(0, 200) }
    case 'status':
      return { ...s, alerts: s.alerts.map((x) => (x.id === a.id ? { ...x, status: a.status } : x)) }
    case 'running':
      return { ...s, running: a.running }
  }
}

interface Store extends State {
  addAlert: (alert: Alert) => void
  setStatus: (id: string, status: AlertStatus) => void
  setRunning: (running: boolean) => void
  flagAt: number
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {
    events: [],
    alerts: [],
    running: true,
    processed: 0,
    flagged: 0,
    latencyTotal: 0,
  })
  const seq = useRef(0)

  useEffect(() => {
    if (!state.running) return
    const tick = () => dispatch({ type: 'event', event: makeEvent(++seq.current) })
    const id = window.setInterval(tick, 1400)
    return () => window.clearInterval(id)
  }, [state.running])

  const addAlert = useCallback((alert: Alert) => dispatch({ type: 'alert', alert }), [])
  const setStatus = useCallback((id: string, status: AlertStatus) => dispatch({ type: 'status', id, status }), [])
  const setRunning = useCallback((running: boolean) => dispatch({ type: 'running', running }), [])

  const value = useMemo(
    () => ({ ...state, addAlert, setStatus, setRunning, flagAt: FLAG_AT }),
    [state, addAlert, setStatus, setRunning],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore must be inside StoreProvider')
  return s
}
