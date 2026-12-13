# Collab Web App — workspace

Two-person web app project. You and your friend each own one part of the app,
commit your work, and Railway deploys it automatically.

## The stack (all free, nothing built from scratch)

| Piece | What it is | Why |
|---|---|---|
| **GitHub** | Shared repo — you each work on your own branch, merge via pull requests | The collaboration hub |
| **VS Code Live Share** | Free VS Code extension — edit the same file at the same time, live | For pair work |
| **Railway** | Your server — auto-deploys from the repo's `main` branch | The deploy target |

## How you two work together (the loop)

1. **Clone** the repo (both of you).
2. **Each takes one task** — e.g. one person builds the frontend, the other the API.
3. **Each works on their own branch**: `git checkout -b your-feature`
4. **Commit + push** your part: `git add .` → `git commit -m "what you did"` → `git push`
5. **Open a pull request** on GitHub → the other person reviews → **merge to main**.
6. **Railway deploys automatically** — your site updates within a minute or two.

Rule: never push straight to `main` — always through a pull request, so you
don't overwrite each other's work.

## Starter app

Minimal Node/Express app. Run it locally:

```
npm install
npm start        # → http://localhost:3000
```

Structure (reshape it to your app):

```
server.js        # the web server / API
public/          # frontend files (HTML/CSS/JS)
```

## Railway

Project: `collab-webapp` (created on the owner's Railway account).
Live at: **https://collab-webapp-production.up.railway.app**
Deploys from the GitHub repo's `main` branch — push to main and it goes live.

## Setup status

- Repo: **https://github.com/Erden8830/survey-app** (private) ✓
- GitHub CLI: logged in as **Erden8830** ✓ (2026-12-13)
- Railway: logged in, app deployed and live ✓
- Friend: **november2o** invited as collaborator (write) — they must accept the invite
- To do: connect the GitHub repo in the Railway dashboard (Deploy → Connect GitHub repo → `Erden8830/survey-app`) so pushes to `main` auto-deploy
