# FinGuard AI

Research showcase and interactive demo for:

> Murad, M. H. R., Tutul, K. H., Rahman, M. A., Bhuiyan, R. H., Islam, S., Islam, F. A., Mahmood, M. M., & Chowdhury, S. A. (2024).
> *AI-Based Deepfake Detection for Fraud Prevention and Cybersecurity in U.S. Digital Banking Systems.*
> Journal of Information Systems Engineering and Management, 9(4s), 4909–4941.

**Detection in the demo is simulated and all customer data is synthetic.** The app shows how the
three capabilities studied in the paper (multimodal, real-time and explainable detection) fit into a
bank workflow. It is not a production deepfake detector.

## Pages

| Route | What it shows | Paper construct |
|---|---|---|
| `#/` | Paper showcase: interactive path model, Tables 5–8, fit, limitations, citation | all |
| `#/kyc` | Selfie + ID + voice check with a combined decision | AMMDFC, XAIDDC |
| `#/feed` | Live scored stream of logins, transfers, voice and video-KYC sessions | ARTDDC |
| `#/alerts` | Analyst queue with reasons and Approve / Escalate / Block | XAIDDC |

## Run locally

```bash
npm install
npm run dev
```

## Deploy (free)

Push to GitHub, then import the repository on vercel.com or netlify.com. Build command `npm run build`,
output directory `dist`. The app uses hash routing, so no rewrite rules are needed.

## Where things live

- `src/data/paper.ts`: every number shown on the site, transcribed from the paper's tables
- `src/detector/types.ts`: the `Detector` interface, the single seam between UI and detection
- `src/detector/simulated.ts`: Phase 1 simulated detector (real image/audio measurements + rules)
- `src/state/feed.ts`: synthetic event generator for the live feed

## Phase 2: real model

Write `src/detector/api.ts` implementing `Detector` that POSTs the file to a FastAPI service and
returns the same `DetectionResult` shape, then switch the export in `src/detector/index.ts`. No page
needs to change.
