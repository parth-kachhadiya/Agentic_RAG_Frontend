# Octra Workspace — Support Frontend

## Setup

```bash
npm install
cp .env.example .env      # edit VITE_API_BASE_URL if your backend isn't on localhost:8000
npm run dev
```

Opens at `http://localhost:5173`. Backend must be running separately (`uvicorn main:app --reload`).

## What's here

- `/login` — login/register (toggle)
- `/` — main chat, streams responses live via `/chat/stream` (SSE)
- `/analytics` — admin-only dashboard (hides itself gracefully for non-admin users)

## Design notes

- Domain tags on each assistant message show which agent(s) answered (billing/technical/product/faq/complaint) — reflects the real multi-agent backend rather than hiding it.
- Stage indicator during the wait uses a terminal-trace style (mono font, blinking cursor) instead of a generic spinner, per the live `stage` events from `/chat/stream`.
- Streamed answer renders token-by-token as it arrives (typewriter effect), not buffered until complete.
