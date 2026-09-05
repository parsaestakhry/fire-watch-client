import { Flame } from "lucide-react";

const colors = {
  ash: "#0e0d0c",
  char: "#17140f",
  smoke: "#a89f92",
  paper: "#efe6d8",
  ember: "#ff5a1f",
  emberDeep: "#c73e0a",
};

export default function Signup() {
  return (
    <div
      className="min-h-screen flex items-center justify-center px-6"
      style={{
        background: colors.ash,
        color: colors.paper,
        fontFamily: "'IBM Plex Mono', monospace",
      }}
    >
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-2 mb-8">
          <Flame size={22} color={colors.ember} fill={colors.ember} />
          <span
            className="text-lg font-semibold tracking-tight"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            EMBER
          </span>
        </div>

        <div
          className="rounded-lg border border-white/10 p-8"
          style={{ background: colors.char }}
        >
          <h1
            className="text-2xl font-semibold mb-1"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Create an account
          </h1>
          <p className="text-sm mb-6" style={{ color: colors.smoke }}>
            Start running fire detections in minutes.
          </p>

          <form className="space-y-4">
            <div>
              <label
                className="text-xs block mb-1.5"
                style={{ color: colors.smoke }}
              >
                Full name
              </label>
              <input
                type="text"
                placeholder="Jane Cooper"
                className="w-full rounded-md bg-transparent border border-white/15 px-3 py-2.5 text-sm outline-none focus:border-[#ff5a1f] transition-colors"
                style={{ color: colors.paper }}
              />
            </div>
            <div>
              <label
                className="text-xs block mb-1.5"
                style={{ color: colors.smoke }}
              >
                Email
              </label>
              <input
                type="email"
                placeholder="you@company.com"
                className="w-full rounded-md bg-transparent border border-white/15 px-3 py-2.5 text-sm outline-none focus:border-[#ff5a1f] transition-colors"
                style={{ color: colors.paper }}
              />
            </div>
            <div>
              <label
                className="text-xs block mb-1.5"
                style={{ color: colors.smoke }}
              >
                Password
              </label>
              <input
                type="password"
                placeholder="At least 8 characters"
                className="w-full rounded-md bg-transparent border border-white/15 px-3 py-2.5 text-sm outline-none focus:border-[#ff5a1f] transition-colors"
                style={{ color: colors.paper }}
              />
            </div>

            <label
              className="flex items-start gap-2 text-xs pt-1"
              style={{ color: colors.smoke }}
            >
              <input type="checkbox" className="mt-0.5 accent-[#ff5a1f]" />I
              agree to the Terms of Service and Privacy Policy.
            </label>

            <button
              type="submit"
              className="w-full rounded-md py-2.5 text-sm font-medium mt-2"
              style={{ background: colors.ember, color: colors.ash }}
            >
              Create account
            </button>
          </form>

          <div className="flex items-center gap-3 my-6">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-xs" style={{ color: colors.smoke }}>
              or
            </span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <button
            className="w-full rounded-md py-2.5 text-sm border border-white/15"
            style={{ color: colors.paper }}
          >
            Continue with SSO
          </button>
        </div>

        <p className="text-center text-sm mt-6" style={{ color: colors.smoke }}>
          Already have an account?{" "}
          <a
            href="/login"
            className="hover:underline"
            style={{ color: colors.ember }}
          >
            Log in
          </a>
        </p>
      </div>
    </div>
  );
}
