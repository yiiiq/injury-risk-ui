# ImpactLens UI

Next.js frontend for the sports injury risk assessment proof of concept.

## Local Development

```bash
npm install
npm run dev
```

Create `.env.local` from `.env.example` and point it at the FastAPI backend:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Backend Contract

The UI sends a `POST /predict` request as `multipart/form-data`.

Fields:

- `video`: uploaded `.mp4` or `.mov` file, used when source is upload
- `sport`: `hockey`, `basketball`, `soccer`, `football`, or `rugby`
- `impact_type`: `collision`, `object_hit`, `fall`, or `twist`
- `body_region`: `head_face`, `upper_body`, or `lower_body`

Expected response:

```json
{
  "risk_level": "moderate",
  "confidence": 0.78,
  "latency_ms": 84,
  "probabilities": {
    "low": 0.12,
    "moderate": 0.78,
    "high": 0.1
  },
  "model_version": "classical_hog_motion_v1"
}
```

## YouTube URLs

YouTube ingestion is intentionally disabled in the current UI. Re-enable it later only after the backend can safely download or transcode remote clips and run the same frame extraction pipeline used for uploads.

## Amplify

Set this environment variable in AWS Amplify:

```bash
NEXT_PUBLIC_API_URL=https://your-app-runner-backend.awsapprunner.com
```
