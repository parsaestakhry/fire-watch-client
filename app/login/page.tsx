"use client";

import { useState, ChangeEvent, FormEvent } from "react";
import { Flame } from "lucide-react";
import { useRouter } from "next/navigation";
import { API_URL } from "../config/config";
import { setAuthCookies } from "../actions";
import { verifySession } from "@/lib/session";
import { useAuth } from "@/components/provider/AuthProvider";
import { useUser } from "@/components/provider/UserProvider";
import { useToast } from "@/components/provider/ToastProvider";

import { colors } from "@/lib/theme";

interface SignInDTO {
  email: string;
  password: string;
}

type Status = "idle" | "loading" | "error" | "success";

export default function Login() {
  const router = useRouter();
  const { setIsAuthenticated } = useAuth();
  const { setUser } = useUser();
  const { toast } = useToast();

  const [form, setForm] = useState<SignInDTO>({ email: "", password: "" });
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string>("");

  const onChange = (e: ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("loading");
    setError("");
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || "Login failed");
      }

      const accessToken = data.access_token ?? data.accessToken;
      const refreshToken = data.refresh_token ?? data.refreshToken;

      if (!accessToken || !refreshToken) {
        throw new Error("Login succeeded but no session tokens were returned.");
      }

      await setAuthCookies(accessToken, refreshToken);

      // Pull the freshly-verified user so the navbar and dashboard reflect the
      // new session immediately, without a manual refresh.
      const sessionUser = await verifySession();
      setIsAuthenticated(true);
      if (sessionUser) setUser(sessionUser);

      setStatus("success");
      toast("success", "Logged in successfully.");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Login failed";
      setStatus("error");
      setError(message);
      toast("error", message);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-6 "
      style={{
        background: colors.ash,
        color: colors.paper,
        fontFamily: "'IBM Plex Mono', monospace",
      }}
    >
      <div className="w-full max-w-sm ">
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
          className="rounded-lg border border-line p-8"
          style={{ background: colors.char }}
        >
          <h1
            className="text-2xl font-semibold mb-1"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Welcome back
          </h1>
          <p className="text-sm mb-6" style={{ color: colors.smoke }}>
            Log in to your Ember dashboard.
          </p>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label
                className="text-xs block mb-1.5"
                style={{ color: colors.smoke }}
              >
                Email
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={onChange}
                placeholder="you@company.com"
                required
                className="w-full rounded-md bg-transparent border border-line-strong px-3 py-2.5 text-sm outline-none focus:border-ember transition-colors"
                style={{ color: colors.paper }}
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs" style={{ color: colors.smoke }}>
                  Password
                </label>
                <a
                  href="#"
                  className="text-xs hover:underline"
                  style={{ color: colors.ember }}
                >
                  Forgot?
                </a>
              </div>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={onChange}
                placeholder="••••••••"
                required
                className="w-full rounded-md bg-transparent border border-line-strong px-3 py-2.5 text-sm outline-none focus:border-ember transition-colors"
                style={{ color: colors.paper }}
              />
            </div>

            {status === "error" && (
              <p className="text-xs" style={{ color: colors.ember }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={status === "loading"}
              className="w-full rounded-md py-2.5 text-sm font-medium mt-2 disabled:opacity-60"
              style={{ background: colors.ember, color: colors.ink }}
            >
              {status === "loading" ? "Logging in..." : "Log in"}
            </button>
          </form>

          <div className="flex items-center gap-3 my-6">
            <div className="h-px flex-1 bg-line" />
            <span className="text-xs" style={{ color: colors.smoke }}>
              or
            </span>
            <div className="h-px flex-1 bg-line" />
          </div>

          <button
            className="w-full rounded-md py-2.5 text-sm border border-line-strong"
            style={{ color: colors.paper }}
          >
            Continue with SSO
          </button>
        </div>

        <p className="text-center text-sm mt-6" style={{ color: colors.smoke }}>
          Don&apos;t have an account?{" "}
          <a
            href="/signup"
            className="hover:underline"
            style={{ color: colors.ember }}
          >
            Sign up
          </a>
        </p>
      </div>
    </div>
  );
}
