# survey-app — instructions for AI agents working in this repo

You are working in a **two-person** web app. Read this file first, then `SPEC.md`.

## The two collaborators

| Side | Person | GitHub | What they own |
|---|---|---|---|
| Backend | Owner | `Erden8830` | `server.js` — the API (survey answers, mental-health tree logic) |
| Frontend | Friend | `november2o` | `public/` — the pages (survey, two-card choice, main screen, globe) |

## Hard rules

1. **Never push to `main` directly.** Work on your own branch:
   `git checkout -b <feature-name>` → commit → `git push` → open a **pull request**.
2. **Don't merge your own PR** — the other person reviews and merges it.
3. **Never commit** `node_modules/`, `.env`, `.railway/` (already in `.gitignore`).
4. Before wiring the frontend to the API, agree on the endpoint shapes with the
   backend owner — don't invent your own.

## The app

- **What it is**: a mental-health community survey app (vulnerable-user platform —
  privacy and safety by design, from day one).
- **Full spec**: `SPEC.md` — read it before writing any code.
- **Stack**: Node/Express (`server.js`) + static frontend (`public/`).
- **Live**: https://collab-webapp-production.up.railway.app
- **Deploys**: automatically from `main` via Railway (push to main → live in ~1-2 min).

## Run locally

```bash
npm install
npm start    # → http://localhost:3000
```

## Current stage

Design sketch only — the owner will detail the main screen (page 3) later.
Don't build pages that aren't specified yet; ask the owner first.
