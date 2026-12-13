# App spec — mental-health community web app (design sketch)

> Status: **DESIGN SKETCH ONLY — do not build yet.** A different AI model will
> build this. This file is the handoff spec. Working title: none yet (repo
> placeholder: `collab-webapp`).

## Concept

A community web app where people socialize — especially people with mental
health problems or who struggle with mental issues. Users connect over common
struggles.

## Pages (4)

### 1. Survey section
The first page/section. A survey users fill out. **The form itself is NOT to be
built now** — just a section that can host the survey.

### 2. Two-card choice section
A section with two cards; the user chooses one of the two.

### 3. Main screen (homepage) — the core
Where people socialize. In the middle of the screen: **a tree**.

- The tree's style depends on the survey the user committed to earlier.
- The tree is an **indicator of the user's current mental health**:
  - severe mental problem → tree reflects it (smaller/darker/less healthy)
  - better psychological well-being → **bigger branches, greener branches**
- Three bottom tabs: **Home · Tabs · Profile**.
- The owner will work more on this page later.

### 4. Globe page
A globe showing the **locations of all platform users**. Users can:
socialize, meet up, message each other, talk about their common struggles.

## Explicitly deferred (later)

- Cybersecurity: username/password login, user security.
- Geolocation privacy for users sharing their location.
- (Note for the build: this is a vulnerable-user platform — privacy and
  safety-by-design belong in the architecture from day one, even if the
  features ship later.)

## Collaboration

Two people (owner + friend), each on their own task/branch, pull requests,
Railway auto-deploy. See README.md for the workflow.
