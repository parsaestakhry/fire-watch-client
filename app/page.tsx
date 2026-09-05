import { Flame } from "lucide-react";

const colors = {
  ash: "#0e0d0c",
  char: "#17140f",
  smoke: "#a89f92",
  paper: "#efe6d8",
  ember: "#ff5a1f",
  emberDeep: "#c73e0a",
};

function Divider() {
  return (
    <div
      className="h-px max-w-6xl mx-auto"
      style={{
        background:
          "linear-gradient(90deg,transparent,rgba(239,230,216,0.25),transparent)",
      }}
    />
  );
}

export default function EmberLanding() {
  return (
    <div
      className="min-h-screen"
      style={{
        background: colors.ash,
        color: colors.paper,
        fontFamily: "'IBM Plex Mono', monospace",
      }}
    >
      {/* NAV */}
      <header className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Flame size={20} color={colors.ember} fill={colors.ember} />
          <span
            className="text-lg font-semibold tracking-tight"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            EMBER
          </span>
        </div>
        <nav
          className="hidden sm:flex items-center gap-8 text-sm"
          style={{ color: colors.smoke }}
        >
          <a href="#how" className="hover:text-[#efe6d8] transition-colors">
            How it works
          </a>
          <a href="#results" className="hover:text-[#efe6d8] transition-colors">
            Sample output
          </a>
          <a href="#specs" className="hover:text-[#efe6d8] transition-colors">
            Specs
          </a>
        </nav>
        <button
          className="rounded-full px-5 py-2 text-sm font-medium"
          style={{ background: colors.ember, color: colors.ash }}
        >
          Get API key
        </button>
      </header>

      {/* HERO */}
      <section className="max-w-6xl mx-auto px-6 pt-10 pb-20 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <div
            className="inline-flex items-center gap-2 text-xs mb-6 rounded-full px-3 py-1 border border-white/10"
            style={{ color: colors.smoke }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{ background: colors.ember }}
            />
            Model live · watching 1,204 camera feeds
          </div>
          <h1
            className="text-5xl sm:text-6xl font-semibold leading-[1.05] tracking-tight"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Spot the fire
            <br />
            before it spreads.
          </h1>
          <p
            className="mt-6 text-base leading-relaxed max-w-md"
            style={{ color: colors.smoke }}
          >
            Point a camera feed at Ember and get a fire/smoke verdict back in
            under 200ms — bounding box, confidence score, severity, all in one
            response.
          </p>
          <div className="mt-8 flex items-center gap-4">
            <button
              className="rounded-md px-6 py-2.5 font-medium"
              style={{ background: colors.ember, color: colors.ash }}
            >
              Run a detection
            </button>
            <button
              className="rounded-md px-6 py-2.5 border border-white/15"
              style={{ color: colors.paper }}
            >
              Read the docs
            </button>
          </div>
          <div className="mt-10 flex gap-8 text-sm">
            {[
              ["98.4%", "recall on wildfire set"],
              ["140ms", "avg. inference"],
              ["0.6%", "false-positive rate"],
            ].map(([n, l]) => (
              <div key={l}>
                <div
                  className="text-2xl"
                  style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    color: colors.ember,
                  }}
                >
                  {n}
                </div>
                <div style={{ color: colors.smoke }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* LIVE DETECTION CARD */}
        <div
          className="rounded-lg border border-white/10 overflow-hidden"
          style={{ background: colors.char }}
        >
          <div
            className="flex items-center justify-between px-4 py-2 border-b border-white/10 text-xs"
            style={{ color: colors.smoke }}
          >
            <span>feed_07 — ridge_north_cam.mp4</span>
            <span className="flex items-center gap-1">
              <span
                className="w-1.5 h-1.5 rounded-full animate-pulse"
                style={{ background: colors.ember }}
              />
              ANALYZING
            </span>
          </div>
          <div
            className="relative aspect-video"
            style={{
              background:
                "linear-gradient(135deg,#3a0f02 0%,#7a1f02 35%,#c73e0a 65%,#ff5a1f 85%,#ffb347 100%)",
            }}
          >
            <div
              className="absolute"
              style={{ top: "28%", left: "38%", width: "34%", height: "42%" }}
            >
              <div
                className="w-full h-full rounded-sm"
                style={{
                  border: `2px solid ${colors.ember}`,
                  boxShadow:
                    "0 0 0 4px rgba(255,90,31,0.15), 0 0 24px rgba(255,90,31,0.35)",
                }}
              />
              <span
                className="absolute -top-6 left-0 text-xs px-2 py-0.5 rounded"
                style={{ background: colors.ember, color: colors.ash }}
              >
                FIRE 96.2%
              </span>
            </div>
            <div
              className="absolute"
              style={{ top: "8%", left: "60%", width: "22%", height: "20%" }}
            >
              <div className="w-full h-full rounded-sm border border-dashed border-white/50" />
              <span className="absolute -top-6 left-0 text-xs px-2 py-0.5 rounded bg-white/15">
                SMOKE 71.8%
              </span>
            </div>
          </div>
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Verdict</span>
              <span
                className="text-xs px-3 py-1 rounded"
                style={{ background: colors.emberDeep, color: colors.paper }}
              >
                ALERT — FIRE DETECTED
              </span>
            </div>
            <Divider />
            <div
              className="grid grid-cols-3 gap-3 text-xs"
              style={{ color: colors.smoke }}
            >
              <div>
                <div
                  style={{
                    color: colors.paper,
                    fontFamily: "'Space Grotesk', sans-serif",
                  }}
                >
                  2
                </div>
                objects found
              </div>
              <div>
                <div
                  style={{
                    color: colors.paper,
                    fontFamily: "'Space Grotesk', sans-serif",
                  }}
                >
                  96.2%
                </div>
                top confidence
              </div>
              <div>
                <div
                  style={{
                    color: colors.paper,
                    fontFamily: "'Space Grotesk', sans-serif",
                  }}
                >
                  118ms
                </div>
                latency
              </div>
            </div>
          </div>
        </div>
      </section>

      <Divider />

      {/* HOW IT WORKS */}
      <section id="how" className="max-w-6xl mx-auto px-6 py-20">
        <h2
          className="text-3xl font-semibold mb-2"
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        >
          Three steps, one verdict
        </h2>
        <p className="mb-12 max-w-lg" style={{ color: colors.smoke }}>
          Send a frame in, get a structured detection back out.
        </p>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            [
              "01",
              "Send a frame",
              "Upload an image or stream a video feed via the API. JPEG, PNG, or RTSP — no preprocessing required.",
            ],
            [
              "02",
              "Model scans it",
              "A vision model trained on flame and smoke patterns locates every hot spot and scores it.",
            ],
            [
              "03",
              "Get the verdict",
              "Bounding boxes, confidence scores, and an alert flag come back as JSON — ready to route to your team.",
            ],
          ].map(([n, t, d]) => (
            <div
              key={n}
              className="rounded-lg border border-white/10 p-6"
              style={{ background: colors.char }}
            >
              <div className="text-xs mb-4" style={{ color: colors.smoke }}>
                {n}
              </div>
              <h3
                className="text-lg mb-2"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                {t}
              </h3>
              <p
                className="text-sm leading-relaxed"
                style={{ color: colors.smoke }}
              >
                {d}
              </p>
            </div>
          ))}
        </div>
      </section>

      <Divider />

      {/* RESULTS SHOWCASE */}
      <section id="results" className="max-w-6xl mx-auto px-6 py-20">
        <h2
          className="text-3xl font-semibold mb-2"
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        >
          What comes back
        </h2>
        <p className="mb-12 max-w-lg" style={{ color: colors.smoke }}>
          Every scan returns a clear read on what&apos;s in frame — no guesswork.
        </p>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* clear */}
          <div
            className="rounded-lg border border-white/10 overflow-hidden"
            style={{ background: colors.char }}
          >
            <div
              className="aspect-video relative flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,#1a2a1f,#0e0d0c)" }}
            >
              <span className="text-xs" style={{ color: colors.smoke }}>
                forest_cam_02.jpg
              </span>
            </div>
            <div className="p-5">
              <div className="flex items-center justify-between mb-3">
                <span
                  className="font-medium"
                  style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                >
                  No fire detected
                </span>
                <span
                  className="text-xs px-2 py-1 rounded border border-white/20"
                  style={{ color: colors.smoke }}
                >
                  CLEAR
                </span>
              </div>
              <Divider />
              <div className="text-xs mt-3" style={{ color: colors.smoke }}>
                confidence: 0.02 · objects: 0 · latency: 96ms
              </div>
            </div>
          </div>

          {/* alert */}
          <div
            className="rounded-lg overflow-hidden border"
            style={{ borderColor: colors.emberDeep }}
          >
            <div
              className="aspect-video relative flex items-center justify-center"
              style={{
                background:
                  "linear-gradient(135deg,#3a0f02 0%,#7a1f02 35%,#c73e0a 65%,#ff5a1f 85%,#ffb347 100%)",
              }}
            >
              <div
                className="w-1/2 h-1/2 rounded-sm"
                style={{
                  border: `2px solid ${colors.ember}`,
                  boxShadow:
                    "0 0 0 4px rgba(255,90,31,0.15), 0 0 24px rgba(255,90,31,0.35)",
                }}
              />
            </div>
            <div className="p-5">
              <div className="flex items-center justify-between mb-3">
                <span
                  className="font-medium"
                  style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                >
                  Fire detected
                </span>
                <span
                  className="text-xs px-2 py-1 rounded"
                  style={{ background: colors.ember, color: colors.ash }}
                >
                  ALERT
                </span>
              </div>
              <Divider />
              <div className="text-xs mt-3" style={{ color: colors.smoke }}>
                confidence: 0.96 · objects: 1 · latency: 118ms
              </div>
            </div>
          </div>
        </div>

        {/* json response */}
        <div
          className="mt-8 rounded-lg border border-white/10 overflow-hidden"
          style={{ background: colors.char }}
        >
          <div
            className="px-4 py-2 border-b border-white/10 text-xs"
            style={{ color: colors.smoke }}
          >
            response.json
          </div>
          <pre
            className="p-5 text-xs leading-relaxed overflow-x-auto"
            style={{ color: "rgba(239,230,216,0.8)" }}
          >
            {`{
  "verdict": "fire_detected",
  "alert": true,
  "detections": [
    { "label": "fire", "confidence": 0.962, "box": [312, 180, 210, 260] },
    { "label": "smoke", "confidence": 0.718, "box": [540, 60, 150, 140] }
  ],
  "latency_ms": 118
}`}
          </pre>
        </div>
      </section>

      <Divider />

      {/* SPECS */}
      <section
        id="specs"
        className="max-w-6xl mx-auto px-6 py-20 grid sm:grid-cols-4 gap-8 text-sm"
      >
        {[
          ["Input", "JPEG, PNG, RTSP stream"],
          ["Output", "JSON — boxes, scores, alert"],
          ["Avg. latency", "140ms per frame"],
          ["Deployment", "Cloud API or on-prem"],
        ].map(([k, v]) => (
          <div key={k}>
            <div className="mb-1" style={{ color: colors.smoke }}>
              {k}
            </div>
            {v}
          </div>
        ))}
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-6 pb-24 text-center">
        <h2
          className="text-3xl sm:text-4xl font-semibold mb-4"
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        >
          Point a camera at it. See what happens.
        </h2>
        <button
          className="rounded-md px-8 py-3 mt-2 font-medium"
          style={{ background: colors.ember, color: colors.ash }}
        >
          Run a detection
        </button>
      </section>

      <footer
        className="border-t border-white/10 py-8 text-center text-xs"
        style={{ color: colors.smoke }}
      >
        Ember Fire Detection — built for early warning, not liability.
      </footer>
    </div>
  );
}
