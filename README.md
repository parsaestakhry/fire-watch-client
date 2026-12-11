<div align="center">

# 🔥 Ember: Fire Watch Web Client

**The Next.js web app of Ember. Users upload videos, run AI smoke and fire detection, watch the annotated results and review the alerts.**

![Next.js](https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?logo=tailwindcss&logoColor=white)
![daisyUI](https://img.shields.io/badge/daisyUI-5A0EF8?logo=daisyui&logoColor=white)

Part of **Ember (Fire Watch)** · [Backend API](https://github.com/parsaestakhry/fire-watch-api-v2) · [AI service](https://github.com/parsaestakhry/Smoke-Fire-Detection)

</div>

---

## Overview

Ember is a full-stack platform for detecting smoke and fire in video. This repository is the frontend: a Next.js App Router application that talks to the [NestJS API](https://github.com/parsaestakhry/fire-watch-api-v2), which in turn runs a fine-tuned [YOLO26n model](https://github.com/parsaestakhry/Smoke-Fire-Detection).

```
Upload video  →  Process with YOLO26n  →  Watch annotated result  →  Review fire/smoke alerts
```

<!-- Tip: add a screenshot or short GIF of the dashboard here, e.g. ![Dashboard](docs/dashboard.gif) -->

## Features

- 🔐 **Secure sessions**: login and sign-up through Server Actions; tokens are kept in **httpOnly cookies** and checked on the server, never exposed to client JavaScript.
- 📤 **Upload and process**: upload a video from the dashboard and start a detection job with one click.
- 📺 **Side-by-side playback**: stream the original and the AI-annotated video. Route handlers proxy the streams and pass `Range` headers through, so seeking works.
- 🚨 **Alerts view**: processed jobs that the model flagged as `fire` or `smoke` become alerts, which you can acknowledge. The selection rules live in a single, dependency-free module (`lib/alerts.ts`).
- 📚 **In-app docs**: a `/docs` page explains how the system works.
- 🌗 **Theming and toasts**: a theme provider and toast notifications, styled with Tailwind CSS and daisyUI.

## Pages

| Route | Description |
| --- | --- |
| `/` | Landing page |
| `/login`, `/signup` | Authentication |
| `/dashboard` | Uploads overview, upload dialog, detection status |
| `/dashboard/uploads/[id]` | Original and annotated video, detection results |
| `/dashboard/alerts` | Fire and smoke alerts with acknowledgement |
| `/docs` | Documentation |

## Getting started

Requirements: Node.js 20+, and the [Ember API](https://github.com/parsaestakhry/fire-watch-api-v2) running on `http://localhost:8000`.

```bash
git clone https://github.com/parsaestakhry/fire-watch-client.git
cd fire-watch-client
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The API address is set in [`app/config/config.ts`](app/config/config.ts).

| Command | Description |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |

## Project structure

```
app/
├── actions.ts                 # Server Actions: login, sign-up, logout (httpOnly cookies)
├── api/uploads/[id]/          # Route handlers: process, stream, processed stream
├── dashboard/                 # Dashboard, upload detail, alerts
├── docs/  login/  signup/
components/                    # NavBar, UploadCard, DashboardShell, providers
lib/                           # session, alerts rules, formatting, theme
```

## Author

**Parsa Estakhri**: M.Sc. Embedded Systems Engineering, University of Freiburg
[GitHub](https://github.com/parsaestakhry) · [LinkedIn](https://www.linkedin.com/in/parsa-estakhri)
