"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Flame, ArrowLeft } from "lucide-react";

const colors = {
  ash: "#0e0d0c",
  char: "#17140f",
  smoke: "#a89f92",
  paper: "#efe6d8",
  ember: "#ff5a1f",
  emberDeep: "#c73e0a",
};

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "architecture", label: "Architecture" },
  { id: "routes", label: "Routes" },
  { id: "auth", label: "Auth & session" },
  { id: "pipeline", label: "Upload → process" },
  { id: "proxy", label: "Media proxy" },
  { id: "dashboard", label: "Dashboard data" },
  { id: "alerts", label: "Alerts" },
  { id: "config", label: "Configuration" },
  { id: "caveats", label: "Known gaps" },
];

/* ---------- layout primitives ---------- */

function Divider() {
  return (
    <div
      className="h-px"
      style={{
        background:
          "linear-gradient(90deg,transparent,rgba(239,230,216,0.25),transparent)",
      }}
    />
  );
}

function Section({
  id,
  title,
  lead,
  children,
}: {
  id: string;
  title: string;
  lead?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-28">
      <h2
        className="text-2xl font-semibold"
        style={{ fontFamily: "'Space Grotesk', sans-serif" }}
      >
        {title}
      </h2>
      {lead && (
        <p className="mt-2 max-w-2xl text-sm leading-relaxed" style={{ color: colors.smoke }}>
          {lead}
        </p>
      )}
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

function Card({ children }: { children: ReactNode }) {
  return (
    <div
      className="rounded-lg border border-white/10 p-5"
      style={{ background: colors.char }}
    >
      {children}
    </div>
  );
}

function Code({ title, children }: { title?: string; children: string }) {
  return (
    <div
      className="overflow-hidden rounded-lg border border-white/10"
      style={{ background: colors.char }}
    >
      {title && (
        <div
          className="border-b border-white/10 px-4 py-2 text-xs"
          style={{ color: colors.smoke }}
        >
          {title}
        </div>
      )}
      <pre
        className="overflow-x-auto p-4 text-xs leading-relaxed"
        style={{ color: "rgba(239,230,216,0.85)" }}
      >
        {children}
      </pre>
    </div>
  );
}

function Steps({ items }: { items: [string, string, string][] }) {
  return (
    <ol className="space-y-4">
      {items.map(([n, title, body], index) => (
        <li key={n} className="grid gap-3 sm:grid-cols-[2.5rem_1fr]">
          <div className="flex flex-col items-center">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-full border text-xs"
              style={{ borderColor: "rgba(255,90,31,0.4)", color: colors.ember }}
            >
              {n}
            </span>
            {index < items.length - 1 && (
              <span
                className="mt-2 hidden w-px flex-1 sm:block"
                style={{ background: "rgba(239,230,216,0.12)" }}
              />
            )}
          </div>
          <div className="pb-1">
            <h3
              className="text-base"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              {title}
            </h3>
            <p className="mt-1 text-sm leading-relaxed" style={{ color: colors.smoke }}>
              {body}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Callout({ children }: { children: ReactNode }) {
  return (
    <div
      className="rounded-lg border-l-2 p-4 text-sm leading-relaxed"
      style={{
        borderColor: colors.ember,
        background: "rgba(255,90,31,0.07)",
        color: colors.paper,
      }}
    >
      {children}
    </div>
  );
}

/* ---------- shared table styling ---------- */

const tableWrap = "overflow-hidden rounded-lg border border-white/10";
const tableBase = "w-full border-collapse text-left text-xs";

function Th({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <th
      className={`border-b border-white/10 px-3 py-2.5 font-medium whitespace-nowrap ${className}`}
      style={{ color: colors.smoke }}
    >
      {children}
    </th>
  );
}

function Td({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <td className={`border-b border-white/5 px-3 py-2.5 align-top ${className}`}>
      {children}
    </td>
  );
}

function Path({ children }: { children: ReactNode }) {
  return (
    <code
      className="rounded px-1.5 py-0.5 text-[11px]"
      style={{ background: "rgba(255,255,255,0.06)", color: colors.ember }}
    >
      {children}
    </code>
  );
}

/* ---------- page ---------- */

export default function DocsPage() {
  return (
    <main
      className="min-h-screen"
      style={{
        background: colors.ash,
        color: colors.paper,
        fontFamily: "'IBM Plex Mono', monospace",
      }}
    >
      <div className="mx-auto flex max-w-7xl gap-12 px-6 py-12">
        {/* TABLE OF CONTENTS */}
        <aside className="hidden w-52 shrink-0 lg:block">
          <div className="sticky top-28">
            <p
              className="mb-3 text-xs uppercase tracking-wider"
              style={{ color: colors.smoke }}
            >
              On this page
            </p>
            <nav className="space-y-1.5 text-sm">
              {SECTIONS.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="block transition-colors hover:text-[#efe6d8]"
                  style={{ color: colors.smoke }}
                >
                  {section.label}
                </a>
              ))}
            </nav>
          </div>
        </aside>

        {/* CONTENT */}
        <div className="min-w-0 flex-1">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm"
            style={{ color: colors.ember }}
          >
            <ArrowLeft size={14} />
            Back to home
          </Link>

          <header className="mt-8">
            <div
              className="mb-5 inline-flex items-center gap-2 text-xs"
              style={{ color: colors.smoke }}
            >
              <Flame size={14} color={colors.ember} fill={colors.ember} />
              EMBER · FIRE &amp; SMOKE DETECTION
            </div>
            <h1
              className="text-4xl font-semibold tracking-tight"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              How Ember works
            </h1>
            <p
              className="mt-4 max-w-2xl text-sm leading-relaxed"
              style={{ color: colors.smoke }}
            >
              This repository is the <strong style={{ color: colors.paper }}>client</strong>.
              It is a Next.js App Router frontend that owns every pixel — landing page,
              authentication screens, the detection dashboard, and the video players. It
              holds no model code. Video frames are sent to a separate backend, a
              YOLO-based detector on <Path>http://localhost:8000</Path>, which returns a
              structured verdict per clip. This page follows a video from the browser to
              that verdict and back.
            </p>
          </header>

          <div className="my-10">
            <Divider />
          </div>

          <div className="space-y-14">
            {/* 1. OVERVIEW */}
            <Section
              id="overview"
              title="Overview"
              lead="Three moving parts. Only the leftmost one lives in this repo."
            >
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  [
                    "Browser",
                    "A single-page-ish Next.js app. Users sign up, log in, upload a clip, trigger detection, and watch the annotated result.",
                  ],
                  [
                    "Next.js server",
                    "The same codebase runs on the server: it owns httpOnly auth cookies, verifies sessions, and proxies video bytes so the backend token never reaches JavaScript.",
                  ],
                  [
                    "Detection backend",
                    "A NestJS + YOLO service on port 8000. Stores uploads and jobs, decodes clips frame by frame, draws boxes, and reports a top class plus accuracy.",
                  ],
                ].map(([title, body]) => (
                  <Card key={title}>
                    <h3
                      className="text-base"
                      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                    >
                      {title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed" style={{ color: colors.smoke }}>
                      {body}
                    </p>
                  </Card>
                ))}
              </div>

              <Callout>
                The one-line mental model: <strong>the frontend never detects anything</strong>.
                It collects a video and an identity, hands both to the backend, and renders
                whatever the backend reports. Everything below is the plumbing that makes
                that safe and streamable.
              </Callout>
            </Section>

            <Divider />

            {/* 2. ARCHITECTURE */}
            <Section
              id="architecture"
              title="Architecture"
              lead="One codebase, two execution contexts — React in the browser and Node on the server — separated by a deliberately thin boundary."
            >
              <Code title="request flow">{`┌──────────────────────── BROWSER (Client Components) ────────────────────────┐
│  /            landing page, marketing copy, sample verdicts                 │
│  /login       POST -> API /auth/login, then setAuthCookies() server action  │
│  /signup      POST -> API /auth/register                                    │
│  /dashboard   upload modal, upload list, job stats, latest result           │
│  /dashboard/uploads/[id]   SSR page: original + AI-processed players        │
└───────────────────────────────────┬─────────────────────────────────────────┘
                                    │  cookies travel automatically (httpOnly)
┌───────────────────────────────────▼─────────────────────────────────────────┐
│                      NEXT.JS SERVER (Route Handlers)                        │
│  /api/uploads/[id]/process            POST  -> API /uploads/process-video   │
│  /api/uploads/[id]/stream             GET   -> API /uploads/[id]            │
│  /api/uploads/[id]/processed/stream   GET   -> API /uploads/processed-video │
│  each one re-attaches the Bearer token and pipes the upstream byte stream   │
└───────────────────────────────────┬─────────────────────────────────────────┘
                                    │  Authorization: Bearer <access_token>
┌───────────────────────────────────▼─────────────────────────────────────────┐
│            DETECTION BACKEND — localhost:8000 (NestJS + YOLO)               │
│  /auth/login  /auth/register  /users/verify  /uploads/upload                │
│  /uploads/get-uploads  /uploads/get-upload-jobs/:name                       │
│  /uploads/process-video/:id  /uploads/processed-video/:jobId  /uploads/:id  │
└─────────────────────────────────────────────────────────────────────────────┘`}</Code>

              <div className={tableWrap}>
                <table className={tableBase}>
                  <thead>
                    <tr>
                      <Th>Layer</Th>
                      <Th>Where it lives</Th>
                      <Th>Responsibility</Th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <Td>UI</Td>
                      <Td>
                        <Path>app/**/page.tsx</Path>, <Path>components/</Path>
                      </Td>
                      <Td>
                        Rendering only. Client Components fetch from the backend directly
                        when they already hold a session; they never read the token
                        themselves.
                      </Td>
                    </tr>
                    <tr>
                      <Td>Session</Td>
                      <Td>
                        <Path>lib/session.ts</Path>, <Path>app/actions.ts</Path>
                      </Td>
                      <Td>
                        Reads the httpOnly cookie, asks the backend who the user is, writes
                        the cookies after login. Server-only (<Path>&quot;use server&quot;</Path>).
                      </Td>
                    </tr>
                    <tr>
                      <Td>Proxy</Td>
                      <Td>
                        <Path>app/api/uploads/**/route.ts</Path>
                      </Td>
                      <Td>
                        Authenticated pass-through for anything the browser cannot fetch on
                        its own — mainly video bytes needed by a <Path>&lt;video&gt;</Path> tag,
                        which cannot send an Authorization header.
                      </Td>
                    </tr>
                    <tr>
                      <Td>Contract</Td>
                      <Td>
                        <Path>app/config/config.ts</Path>
                      </Td>
                      <Td>
                        A single exported <Path>API_URL</Path> constant pointing at the backend.
                      </Td>
                    </tr>
                    <tr>
                      <Td>Shared rules</Td>
                      <Td>
                        <Path>lib/alerts.ts</Path>, <Path>lib/format.ts</Path>
                      </Td>
                      <Td>
                        Pure helpers with no directive, so both Server and Client
                        Components may call them. Anything marked{" "}
                        <Path>&quot;use client&quot;</Path> — the hooks in{" "}
                        <Path>lib/dashboard-data.ts</Path> — cannot be called from the
                        server, which is why the two are kept apart.
                      </Td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Section>

            <Divider />

            {/* 3. ROUTES */}
            <Section
              id="routes"
              title="Routes"
              lead="Every URL the app serves, and what it does."
            >
              <div className={tableWrap}>
                <table className={tableBase}>
                  <thead>
                    <tr>
                      <Th>Route</Th>
                      <Th>Kind</Th>
                      <Th>Behaviour</Th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <Td>
                        <Path>/</Path>
                      </Td>
                      <Td>Client Component</Td>
                      <Td>
                        Marketing landing page. Hero, a three-step explainer, sample
                        verdicts, response JSON, specs, and a privacy note. The stat figures
                        on it are hardcoded copy, not live data.
                      </Td>
                    </tr>
                    <tr>
                      <Td>
                        <Path>/docs</Path>
                      </Td>
                      <Td>Client Component</Td>
                      <Td>This page.</Td>
                    </tr>
                    <tr>
                      <Td>
                        <Path>/login</Path>
                      </Td>
                      <Td>Client Component</Td>
                      <Td>
                        Posts credentials to the backend, then calls the{" "}
                        <Path>setAuthCookies</Path> server action and redirects home.
                      </Td>
                    </tr>
                    <tr>
                      <Td>
                        <Path>/signup</Path>
                      </Td>
                      <Td>Client Component</Td>
                      <Td>
                        Registers a user and swaps the form for a success message. It does
                        not log the new user in.
                      </Td>
                    </tr>
                    <tr>
                      <Td>
                        <Path>/dashboard</Path>
                      </Td>
                      <Td>Client Component</Td>
                      <Td>
                        Signed-in workspace: four stat cards, the upload modal, recent
                        uploads, and the most recent processed job.
                      </Td>
                    </tr>
                    <tr>
                      <Td>
                        <Path>/dashboard/alerts</Path>
                      </Td>
                      <Td>Client Component</Td>
                      <Td>
                        Alerts tab. Every processed job the model classified as fire or
                        smoke, newest first, with browser-local acknowledgement.
                      </Td>
                    </tr>
                    <tr>
                      <Td>
                        <Path>/dashboard/uploads/[id]</Path>
                      </Td>
                      <Td>Server Component</Td>
                      <Td>
                        Detail view for one upload. Redirects to <Path>/login</Path> when
                        unauthenticated, lists the job history, and plays the original and
                        processed videos side by side.
                      </Td>
                    </tr>
                    <tr>
                      <Td>
                        <Path>/api/uploads/[id]/process</Path>
                      </Td>
                      <Td>Route Handler · POST</Td>
                      <Td>Starts a detection job.</Td>
                    </tr>
                    <tr>
                      <Td>
                        <Path>/api/uploads/[id]/stream</Path>
                      </Td>
                      <Td>Route Handler · GET</Td>
                      <Td>Streams the original upload, Range-aware for seeking.</Td>
                    </tr>
                    <tr>
                      <Td>
                        <Path>/api/uploads/[id]/processed/stream</Path>
                      </Td>
                      <Td>Route Handler · GET</Td>
                      <Td>
                        Streams the annotated video for a given{" "}
                        <Path>?jobId=</Path>.
                      </Td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p className="text-sm leading-relaxed" style={{ color: colors.smoke }}>
                <Path>app/layout.tsx</Path> is the root layout. It runs{" "}
                <Path>verifySession()</Path> on every request, seeds an{" "}
                <Path>AuthProvider</Path> with the resulting boolean, seeds a{" "}
                <Path>UserProvider</Path> with the user object, and renders the shared{" "}
                <Path>&lt;Navbar&gt;</Path> above every page. That is why the navbar can show
                the user chip on first paint without a client-side round trip.
              </p>
            </Section>

            <Divider />

            {/* 4. AUTH */}
            <Section
              id="auth"
              title="Auth & session"
              lead="Two tokens, two cookies, and one server-side verification per request."
            >
              <Steps
                items={[
                  [
                    "01",
                    "Credentials go out",
                    "The login form POSTs email and password straight to API /auth/login. On success the backend returns access_token and refresh_token.",
                  ],
                  [
                    "02",
                    "Cookies go in, httpOnly",
                    "The setAuthCookies server action stores both as httpOnly, sameSite=lax cookies: access_token for 7 days, refresh_token for 30. Because they are httpOnly, no client script — and no XSS payload — can read them.",
                  ],
                  [
                    "03",
                    "The layout verifies",
                    "On each server render, verifySession() reads access_token and calls API /users/verify with it as both a query param and a Bearer header. A 401 or 403 means signed out; success returns the user payload that feeds UserProvider.",
                  ],
                  [
                    "04",
                    "Server-only guards",
                    "getSession() is the cheap check — it just reports whether a cookie exists and exposes the raw token for outbound calls. Server code that needs the token (route handlers, the detail page) uses it; client components call the server actions instead.",
                  ],
                ]}
              />

              <Code title="lib/session.ts — the two helpers">{`getSession()    -> { isAuthenticated: true, access_token } | null   // cookie presence only
verifySession() -> UserPayloadType | null                      // asks API /users/verify

// both are "use server", so a Client Component calling them
// is really making a round trip to the Next.js server.`}</Code>

              <Callout>
                The token is deliberately kept out of the browser. A Client Component that
                needs uploads calls <Path>getSession()</Path>, gets the raw token, and
                attaches the Bearer header itself — the token exists only for the duration
                of that request, never in a cookie the page can read or in a{" "}
                <Path>localStorage</Path> entry.
              </Callout>
            </Section>

            <Divider />

            {/* 5. PIPELINE */}
            <Section
              id="pipeline"
              title="Upload → process"
              lead="The happy path, end to end. Two user actions and one long-running backend call."
            >
              <Steps
                items={[
                  [
                    "01",
                    "Pick a clip",
                    "The dashboard upload modal takes a name plus a video file. Validation is client-side: the type must start with video/ and the size must stay under MAX_SIZE, currently 100 MB.",
                  ],
                  [
                    "02",
                    "Upload as multipart",
                    "handleUpload builds a FormData with upload_name, user_id and file, then POSTs it to API /uploads/upload with the Bearer token. On success the modal closes and uploadsVersion increments, which re-runs the dashboard effect and refreshes the lists.",
                  ],
                  [
                    "03",
                    "Open the upload",
                    "Recent uploads render through UploadCard and link to /dashboard/uploads/[id]. The id in the URL is the database id, not the name — the name is used only for job lookups.",
                  ],
                  [
                    "04",
                    "Process video",
                    "ProcessUploadButton POSTs to the local proxy route /api/uploads/[id]/process. The route validates the id, confirms the session, re-lists the user's uploads to prove ownership, and only then calls API /uploads/process-video/:id.",
                  ],
                  [
                    "05",
                    "Read the verdict",
                    "The backend answers with upload_name, job_id, frames, top_class and overall_accuracy. The button renders that summary inline and calls router.refresh() so the server-rendered detail page picks up the new job and its processed video.",
                  ],
                ]}
              />

              <Code title="POST /uploads/process-video/:id — response">{`{
  "upload_name": "ridge_clip_01",
  "job_id": "3f9c...",
  "frames": 1840,
  "top_class": "fire",
  "overall_accuracy": 0.93
}`}</Code>

              <p className="text-sm leading-relaxed" style={{ color: colors.smoke }}>
                Note the accuracy convention: the UI treats a value at or below{" "}
                <Path>1</Path> as a fraction and multiplies by 100, so both{" "}
                <Path>0.93</Path> and <Path>93</Path> render as 93.0%. Status is inferred
                from <Path>top_class</Path> — the dashboard counts a job as a fire or smoke
                classification by comparing that string, lowercased and trimmed, to{" "}
                <Path>&quot;fire&quot;</Path> and <Path>&quot;smoke&quot;</Path>.
              </p>
            </Section>

            <Divider />

            {/* 6. PROXY */}
            <Section
              id="proxy"
              title="Media proxy"
              lead="Why three route handlers exist when the browser could call the backend directly."
            >
              <p className="text-sm leading-relaxed" style={{ color: colors.smoke }}>
                An <Path>&lt;video src=&quot;...&quot;&gt;</Path> element cannot attach an
                Authorization header, and the backend requires one. So the bytes are fetched
                on the server — where the httpOnly cookie is readable — and piped back
                through the same origin. The browser sees a same-origin URL, the backend sees
                a legitimate Bearer token, and the token itself never enters the page.
              </p>

              <div className={tableWrap}>
                <table className={tableBase}>
                  <thead>
                    <tr>
                      <Th>Handler</Th>
                      <Th>Guard</Th>
                      <Th>Upstream</Th>
                      <Th>Headers forwarded</Th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <Td>
                        <Path>process</Path>
                      </Td>
                      <Td>session + id validity + ownership</Td>
                      <Td>
                        <Path>POST /uploads/process-video/:id</Path>
                      </Td>
                      <Td>
                        <Path>content-type</Path>
                      </Td>
                    </tr>
                    <tr>
                      <Td>
                        <Path>stream</Path>
                      </Td>
                      <Td>session + id validity</Td>
                      <Td>
                        <Path>GET /uploads/:id</Path>
                      </Td>
                      <Td>
                        <Path>range</Path> in; <Path>accept-ranges</Path>,{" "}
                        <Path>content-length</Path>, <Path>content-range</Path> out
                      </Td>
                    </tr>
                    <tr>
                      <Td>
                        <Path>processed/stream</Path>
                      </Td>
                      <Td>session + id validity + jobId present</Td>
                      <Td>
                        <Path>GET /uploads/processed-video/:jobId</Path>
                      </Td>
                      <Td>
                        <Path>content-length</Path>
                      </Td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <ul className="space-y-2 text-sm leading-relaxed" style={{ color: colors.smoke }}>
                <li>
                  • Range requests are forwarded verbatim, which is what makes timeline
                  scrubbing work on the original upload.
                </li>
                <li>
                  • Every handler sets <Path>Cache-Control: no-store</Path> and passes{" "}
                  <Path>cache: &quot;no-store&quot;</Path> upstream, so no frame is cached on
                  disk or in a CDN.
                </li>
                <li>
                  • Upstream failures are translated, not leaked: <Path>400</Path> for a bad
                  id, <Path>401</Path> for a missing session, <Path>404</Path> for an upload
                  the user does not own, <Path>502</Path> when ownership cannot be confirmed.
                </li>
              </ul>
            </Section>

            <Divider />

            {/* 7. DASHBOARD DATA */}
            <Section
              id="dashboard"
              title="Dashboard data"
              lead="Where each number on the dashboard comes from."
            >
              <Steps
                items={[
                  [
                    "01",
                    "One effect, many calls",
                    "The dashboard effect runs on mount and whenever uploadsVersion changes. It resolves the session and user first, then GETs API /uploads/get-uploads?id=<user id>.",
                  ],
                  [
                    "02",
                    "Fan-out per upload",
                    "For every upload it fires GET API /uploads/get-upload-jobs/:upload_name and flattens the results into one jobs array. A failure in any single call fails the whole batch, which is why both lists share one error string.",
                  ],
                  [
                    "03",
                    "Derived, never stored",
                    "Stat cards, the fire/smoke counts and the latest job are all computed during render from uploads and jobs — no separate stats endpoint exists.",
                  ],
                  [
                    "04",
                    "Server-rendered detail",
                    "The detail page repeats the same lookups on the server instead, reusing the cookie rather than a client token, so the video players get their sources in the first HTML response.",
                  ],
                ]}
              />

              <Code title="dashboard derivation">{`fireJobs   = jobs where top_class.trim().toLowerCase() === "fire"
smokeJobs  = jobs where top_class.trim().toLowerCase() === "smoke"
latestJob  = jobs sorted by _id descending, first element
stat cards = uploads.length, jobs.length, fireJobs, smokeJobs`}</Code>

              <p className="text-sm leading-relaxed" style={{ color: colors.smoke }}>
                The detail page then builds exactly one or two video sources: the original at{" "}
                <Path>/api/uploads/[id]/stream</Path>, plus an &quot;AI processed&quot; player
                pointing at <Path>?jobId=</Path> for <Path>jobs[0]</Path> — whichever job the
                backend returned first.
              </p>
            </Section>

            <Divider />

            {/* 8. CONFIG */}
            <Section
              id="config"
              title="Configuration"
              lead="What you need to run, and what the running pieces need from each other."
            >
              <Code title="toolchain">{`Next.js 16.3.4 · React 19.2.8 · TypeScript 5
Tailwind CSS v4 (@import "tailwindcss") · daisyUI 5 · lucide-react

npm run dev    # start the client on http://localhost:3000
npm run build  # production build
npm run lint   # eslint`}</Code>

              <div className={tableWrap}>
                <table className={tableBase}>
                  <thead>
                    <tr>
                      <Th>Setting</Th>
                      <Th>Location</Th>
                      <Th>Value</Th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <Td>Backend origin</Td>
                      <Td>
                        <Path>app/config/config.ts</Path>
                      </Td>
                      <Td>
                        <Path>http://localhost:8000</Path> — hardcoded here and imported by
                        both server and client code.
                      </Td>
                    </tr>
                    <tr>
                      <Td>Upload size cap</Td>
                      <Td>
                        <Path>app/dashboard/page.tsx</Path>
                      </Td>
                      <Td>
                        <Path>MAX_SIZE = 100 * 1024 * 1024</Path> — enforced again by the
                        backend&apos;s multer limits and its own copy of the same constant.
                      </Td>
                    </tr>
                    <tr>
                      <Td>Path alias</Td>
                      <Td>
                        <Path>tsconfig.json</Path>
                      </Td>
                      <Td>
                        <Path>@/*</Path> maps to the repo root, e.g.{" "}
                        <Path>@/lib/session</Path>.
                      </Td>
                    </tr>
                    <tr>
                      <Td>Auth cookies</Td>
                      <Td>
                        <Path>app/actions.ts</Path>
                      </Td>
                      <Td>
                        httpOnly, sameSite=lax, secure only in production, 7-day access /
                        30-day refresh.
                      </Td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <Callout>
                <strong>Prerequisite:</strong> the detection backend must be reachable at{" "}
                <Path>http://localhost:8000</Path>. There is no mock or fallback — if it is
                down, session verification throws and the authenticated surfaces report
                load failures.
              </Callout>
            </Section>

            <Divider />

            {/* 8a. ALERTS */}
            <Section
              id="alerts"
              title="Alerts"
              lead="There is no alerts endpoint, so an alert is derived: a processed job whose top class is fire or smoke."
            >
              <p className="text-sm leading-relaxed" style={{ color: colors.smoke }}>
                The backend stores detections, not alerts. The only detection record is an{" "}
                <Path>Ember</Path> document — <Path>upload_name</Path>,{" "}
                <Path>job_id</Path>, <Path>frames</Path>, <Path>top_class</Path>,{" "}
                <Path>overall_accuracy</Path> — so the alerts tab is a view over data the
                dashboard already fetches. <Path>lib/alerts.ts</Path> owns that rule in one
                place: keep the jobs whose <Path>top_class</Path> trims to{" "}
                <Path>fire</Path> or <Path>smoke</Path>, attach the owning upload, and sort
                newest first.
              </p>

              <Steps
                items={[
                  [
                    "01",
                    "Reuse the same data",
                    "The tab calls the shared useDashboardData hook, so it loads uploads and jobs exactly as the dashboard does — no extra endpoint is invented on the client.",
                  ],
                  [
                    "02",
                    "Derive, then present",
                    "deriveAlerts() filters, normalises and sorts. The view adds filters by state and class, plus counts, but holds no rules of its own.",
                  ],
                  [
                    "03",
                    "Acknowledge locally",
                    "The backend has no read/unread field, so acknowledgement lives in localStorage under ember.acknowledged-alerts, keyed by <upload_name>::<job_id>. It syncs across tabs via the storage event.",
                  ],
                  [
                    "04",
                    "Degrade honestly",
                    "Job documents carry no timestamp of their own, so an alert is dated by its upload's created_at; the tiebreak is descending job id. Jobs whose upload is gone still appear, with no video link.",
                  ],
                ]}
              />

              <Code title="lib/alerts.ts — the rule">{`isAlertClass(top_class)  -> top_class.trim().toLowerCase() is "fire" or "smoke"
                          // the backend's own union has a trailing-space typo: 'fire '
dedupe by                -> upload_name::job_id   // job lookups are name-keyed
alert.id                 -> \`\${upload_name}::\${job_id}\`   // stable acks
sort                     -> upload.created_at desc, then job_id desc`}</Code>

              <Callout>
                Job lookups are keyed by <Path>upload_name</Path>, and the backend does
                not make names unique. When a name is uploaded or processed more than
                once the same job document returns for each lookup, so the fan-out
                queries each distinct name once and the derivation collapses repeated{" "}
                <Path>upload_name::job_id</Path> pairs. If two uploads genuinely share a
                name the job cannot be attributed to one of them, so those alerts appear
                without a video link rather than pointing at a guess.
              </Callout>

              <Callout>
                Acknowledgement is per browser, not per account: clearing site data or
                using another device shows every alert as new again. Making it durable
                would need a field on the job document and a write endpoint — neither
                exists yet.
              </Callout>
            </Section>

            <Divider />

            {/* 9. CAVEATS */}
            <Section
              id="caveats"
              title="Known gaps"
              lead="Behaviour that is either unfinished or easy to misread when you are new to the codebase."
            >
              <ul className="space-y-3 text-sm leading-relaxed" style={{ color: colors.smoke }}>
                <li>
                  • <strong style={{ color: colors.paper }}>No logout.</strong> The sidebar
                  &quot;Log out&quot; entry is a plain link to <Path>/login</Path> and never
                  clears the cookies; they expire on their own after 7 days.
                </li>
                <li>
                  • <strong style={{ color: colors.paper }}>Decorative-only controls.</strong>{" "}
                  &quot;Continue with SSO&quot;, &quot;Forgot?&quot;, and the sidebar{" "}
                  <Path>Feeds</Path> and <Path>Settings</Path> tabs have no behaviour behind
                  them. The &quot;Add camera&quot; modal opens and validates nothing — its
                  submit button is disabled, and no stream is ever connected.
                </li>
                <li>
                  • <strong style={{ color: colors.paper }}>Size messaging is stale.</strong>{" "}
                  Validation allows 100 MB on both sides, which is what the labels now say.
                </li>
                <li>
                  • <strong style={{ color: colors.paper }}>Dashboard does not guard.</strong>{" "}
                  There is no middleware or redirect, so <Path>/dashboard</Path> and{" "}
                  <Path>/dashboard/alerts</Path> render their skeleton and a load error for
                  signed-out visitors. Only the upload detail page redirects.
                </li>
                <li>
                  • <strong style={{ color: colors.paper }}>Alerts are derived, not stored.</strong>{" "}
                  There is no alerts resource on the backend, so an alert is any job whose{" "}
                  <Path>top_class</Path> is fire or smoke, and acknowledgement is
                  browser-local (<Path>localStorage</Path>) rather than per account. Jobs
                  carry no timestamp, so an alert is dated by its upload&apos;s{" "}
                  <Path>created_at</Path>.
                </li>
                <li>
                  • <strong style={{ color: colors.paper }}>
                    Uploads are identified by name for jobs.
                  </strong>{" "}
                  Job lookups key off <Path>upload_name</Path>, so two uploads sharing a name
                  would share a job list.
                </li>
                <li>
                  • <strong style={{ color: colors.paper }}>Jobs are fetched per upload.</strong>{" "}
                  The dashboard issues one request per upload on every refresh; there is no
                  combined endpoint.
                </li>
              </ul>
            </Section>
          </div>

          <div className="mt-14">
            <Divider />
          </div>

          <footer
            className="flex flex-wrap items-center justify-between gap-4 py-8 text-xs"
            style={{ color: colors.smoke }}
          >
            <span>Ember Fire Detection — client documentation.</span>
            <Link href="/dashboard" style={{ color: colors.ember }}>
              Run a detection →
            </Link>
          </footer>
        </div>
      </div>
    </main>
  );
}
