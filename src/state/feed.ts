// Synthetic event stream for the real-time demo. Every customer, amount and
// device here is generated; none of it is real banking data.

export type EventKind = 'Login' | 'Transfer' | 'New payee' | 'Voice authentication' | 'Video KYC'

export interface FeedEvent {
  id: string
  time: number
  kind: EventKind
  customer: string
  amount?: number
  channel: 'Mobile app' | 'Web' | 'Call centre' | 'Branch video'
  location: string
  device: string
  score: number
  latencyMs: number
  reasons: string[]
}

const FIRST = ['Alex', 'Jordan', 'Sam', 'Taylor', 'Morgan', 'Riley', 'Casey', 'Jamie', 'Avery', 'Quinn', 'Drew', 'Reese']
const LAST = ['Rivera', 'Nguyen', 'Patel', 'Kim', 'Okafor', 'Haddad', 'Silva', 'Brooks', 'Chen', 'Novak', 'Ahmed', 'Lopez']
const CITIES = ['New York, NY', 'Austin, TX', 'Chicago, IL', 'Seattle, WA', 'Miami, FL', 'Denver, CO', 'Atlanta, GA', 'Wilmington, DE']
const FOREIGN = ['Proxy / VPN exit', 'Unrecognised country', 'Tor exit node']
const DEVICES = ['iPhone 16', 'Pixel 10', 'Galaxy S26', 'MacBook (Safari)', 'Windows (Chrome)', 'iPad']

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]

const KIND_CHANNEL: Record<EventKind, FeedEvent['channel'][]> = {
  Login: ['Mobile app', 'Web'],
  Transfer: ['Mobile app', 'Web'],
  'New payee': ['Mobile app', 'Web'],
  'Voice authentication': ['Call centre'],
  'Video KYC': ['Branch video', 'Mobile app'],
}

const RISK_REASONS: Record<EventKind, string[]> = {
  Login: ['Login from a device never seen on this account', 'Impossible travel: two cities 40 minutes apart', 'Face-unlock selfie scored as synthetic'],
  Transfer: ['Amount is 9× the customer’s 90-day average', 'Payee added less than 10 minutes ago', 'Session started with a voice-cloned call-centre reset'],
  'New payee': ['Payee account linked to three earlier fraud reports', 'Request followed a password reset by phone', 'Typing rhythm does not match the customer'],
  'Voice authentication': ['Voice print matches but prosody is synthetic', 'Spectral artefacts typical of neural voice cloning', 'Caller could not answer a live challenge phrase'],
  'Video KYC': ['Face-swap blending detected around the jaw', 'No natural blinking in 20 seconds of video', 'Lip movement out of sync with audio'],
}

export function makeEvent(n: number): FeedEvent {
  const kind = pick<EventKind>(['Login', 'Login', 'Transfer', 'Transfer', 'New payee', 'Voice authentication', 'Video KYC'])
  const risky = Math.random() < 0.22
  const score = risky ? 70 + Math.floor(Math.random() * 30) : Math.floor(Math.random() * (Math.random() < 0.3 ? 69 : 40))
  const reasons = risky
    ? [...RISK_REASONS[kind]].sort(() => Math.random() - 0.5).slice(0, 2 + Math.floor(Math.random() * 2))
    : []
  return {
    id: `EV-${String(n).padStart(5, '0')}`,
    time: Date.now(),
    kind,
    customer: `${pick(FIRST)} ${pick(LAST)}`,
    amount: kind === 'Transfer' ? Math.round((risky ? 4000 + Math.random() * 46000 : 20 + Math.random() * 1800) * 100) / 100 : undefined,
    channel: pick(KIND_CHANNEL[kind]),
    location: risky && Math.random() < 0.5 ? pick(FOREIGN) : pick(CITIES),
    device: pick(DEVICES),
    score,
    latencyMs: Math.round(35 + Math.random() * (risky ? 140 : 80)),
    reasons,
  }
}
