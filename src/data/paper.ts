// All figures transcribed from:
// Murad et al. (2024), "AI-Based Deepfake Detection for Fraud Prevention and
// Cybersecurity in U.S. Digital Banking Systems", JISEM 9(4s), 4909–4941.
// Tables 3, 5, 6, 7 and 8. Keep every number on the site sourced from here.

export type ConstructId = 'AMMDFC' | 'ARTDDC' | 'XAIDDC' | 'DTDE' | 'DBFCR'

export interface Construct {
  id: ConstructId
  short: string
  name: string
  role: 'capability' | 'mediator' | 'outcome'
  alpha: number
  cr: number
  ave: number
}

export const constructs: Record<ConstructId, Construct> = {
  AMMDFC: { id: 'AMMDFC', short: 'Multimodal', name: 'AI-Driven Multimodal Deepfake Detection Capability', role: 'capability', alpha: 0.948, cr: 0.958, ave: 0.793 },
  ARTDDC: { id: 'ARTDDC', short: 'Real-time', name: 'AI-Enabled Real-Time Deepfake Detection Capability', role: 'capability', alpha: 0.958, cr: 0.966, ave: 0.827 },
  XAIDDC: { id: 'XAIDDC', short: 'Explainable', name: 'Explainable AI-Based Deepfake Detection Capability', role: 'capability', alpha: 0.965, cr: 0.971, ave: 0.85 },
  DTDE: { id: 'DTDE', short: 'Detection effectiveness', name: 'Deepfake Threat Detection Effectiveness', role: 'mediator', alpha: 0.942, cr: 0.954, ave: 0.775 },
  DBFCR: { id: 'DBFCR', short: 'Fraud & cyber resilience', name: 'Digital Banking Fraud and Cybersecurity Resilience', role: 'outcome', alpha: 0.949, cr: 0.959, ave: 0.796 },
}

export interface PathResult {
  id: string
  from: ConstructId
  to: ConstructId
  beta: number
  t: number
  ci: [number, number]
  f2: number
  effect: 'Small' | 'Medium' | 'Large'
}

// Table 7 (direct effects, bootstrapping) + Table 5 (f²). All p < 0.001, all accepted.
export const paths: PathResult[] = [
  { id: 'H1', from: 'AMMDFC', to: 'DBFCR', beta: 0.268, t: 8.914, ci: [0.209, 0.326], f2: 0.148, effect: 'Small' },
  { id: 'H2', from: 'ARTDDC', to: 'DBFCR', beta: 0.344, t: 11.533, ci: [0.286, 0.403], f2: 0.235, effect: 'Medium' },
  { id: 'H3', from: 'XAIDDC', to: 'DBFCR', beta: 0.22, t: 7.477, ci: [0.161, 0.278], f2: 0.098, effect: 'Small' },
  { id: 'H4', from: 'AMMDFC', to: 'DTDE', beta: 0.398, t: 14.297, ci: [0.293, 0.423], f2: 0.344, effect: 'Medium' },
  { id: 'H5', from: 'ARTDDC', to: 'DTDE', beta: 0.426, t: 14.735, ci: [0.342, 0.452], f2: 0.395, effect: 'Large' },
  { id: 'H6', from: 'XAIDDC', to: 'DTDE', beta: 0.412, t: 14.886, ci: [0.368, 0.481], f2: 0.369, effect: 'Large' },
  { id: 'H7', from: 'DTDE', to: 'DBFCR', beta: 0.357, t: 10.692, ci: [0.357, 0.466], f2: 0.162, effect: 'Medium' },
]

// Table 8. All partial mediation (VAF between 20% and 80%).
export const mediation = [
  { id: 'H8', from: 'AMMDFC' as ConstructId, indirect: 0.142, t: 8.684, direct: 0.268, total: 0.41, vaf: 34.63 },
  { id: 'H9', from: 'ARTDDC' as ConstructId, indirect: 0.152, t: 8.766, direct: 0.344, total: 0.496, vaf: 30.65 },
  { id: 'H10', from: 'XAIDDC' as ConstructId, indirect: 0.147, t: 8.478, direct: 0.22, total: 0.367, vaf: 40.05 },
]

// Table 6.
export const fit = {
  r2: { DBFCR: 0.64, DTDE: 0.542 },
  adjR2: { DBFCR: 0.637, DTDE: 0.539 },
  q2: { DBFCR: 0.536, DTDE: 0.576 },
  srmr: 0.026,
  nfi: 0.961,
}

export const paper = {
  title: 'AI-Based Deepfake Detection for Fraud Prevention and Cybersecurity in U.S. Digital Banking Systems',
  authors: [
    'Md Hasibur Rahman Murad',
    'Kabir Hossain Tutul',
    'Md Atiqur Rahman',
    'Rakibul Hassan Bhuiyan',
    'Saidul Islam',
    'Farazi Ahsanul Islam',
    'Md Mishal Mahmood',
    'Shahed Ahmed Chowdhury',
  ],
  journal: 'Journal of Information Systems Engineering and Management',
  volume: '9',
  issue: '4s',
  year: 2024,
  pages: '4909–4941',
  url: 'https://www.jisem-journal.com/index.php/journal/article/view/15360',
  sample: 510,
  software: 'SmartPLS 4',
  bootstrap: 1000,
  theories: [
    { name: 'Resource-Based View', note: 'AI detection capability as a valuable, hard-to-copy bank resource.' },
    { name: 'Dynamic Capabilities Theory', note: 'Sensing and responding to fast-evolving synthetic-media threats.' },
    { name: 'Organizational Information Processing Theory', note: 'Real-time, multimodal signals raise a bank’s capacity to process threat information.' },
    { name: 'Organizational Resilience Theory', note: 'Detection effectiveness turns into fraud and cyber resilience.' },
  ],
  limitations: [
    'Cross-sectional design: one point in time, so no temporal causality.',
    'Self-reported perceptions from a questionnaire, not measured detection performance.',
    'U.S. digital banking only; results may differ under other regulatory regimes.',
    'Only three AI capabilities modelled; adversarial robustness, governance, data quality and others were left out.',
    'No comparison of actual detection algorithms against real attack datasets.',
  ],
  futureWork: [
    'Longitudinal designs that follow detection capability over time.',
    'Experiments measuring real success rates, response times and false-positive rates.',
    'Comparisons across banks, fintechs and credit unions, and across countries.',
  ],
}

export const bibtex = `@article{murad2024deepfake,
  title   = {AI-Based Deepfake Detection for Fraud Prevention and Cybersecurity in U.S. Digital Banking Systems},
  author  = {Murad, Md Hasibur Rahman and Tutul, Kabir Hossain and Rahman, Md Atiqur and Bhuiyan, Rakibul Hassan and Islam, Saidul and Islam, Farazi Ahsanul and Mahmood, Md Mishal and Chowdhury, Shahed Ahmed},
  journal = {Journal of Information Systems Engineering and Management},
  volume  = {9},
  number  = {4s},
  pages   = {4909--4941},
  year    = {2024}
}`
