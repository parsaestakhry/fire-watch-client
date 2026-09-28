"use client";

import { useState, ChangeEvent, FormEvent } from "react";
import { Flame, CheckCircle2, XCircle, X } from "lucide-react";
import { API_URL } from "../config/config";
import { setAuthCookies } from "../actions";
import { redirect } from "next/navigation";

const colors = {
  ash: "#0e0d0c",
  char: "#17140f",
  smoke: "#a89f92",
  paper: "#efe6d8",
  ember: "#ff5a1f",
  emberDeep: "#c73e0a",
};

interface SignInDTO {
  email: string;
  password: string;
}

type Status = "idle" | "loading" | "error" | "success";

interface Toast {
  id: number;
  type: "success" | "error";
  message: string;
}

function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: Toast[];
  onDismiss: (id: number) => void;
}) {
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 w-80 max-w-[90vw]">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="flex items-start gap-2 rounded-md border border-white/10 px-3 py-2.5 shadow-lg"
          style={{ background: colors.char, color: colors.paper }}
        >
          {t.type === "success" ? (
            <CheckCircle2
              size={18}
              color={colors.ember}
              className="shrink-0 mt-0.5"
            />
          ) : (
            <XCircle
              size={18}
              color={colors.emberDeep}
              className="shrink-0 mt-0.5"
            />
          )}
          <p className="text-sm flex-1">{t.message}</p>
          <button onClick={() => onDismiss(t.id)} className="shrink-0">
            <X size={14} color={colors.smoke} />
          </button>
        </div>
      ))}
    </div>
  );
}

export default function Login() {
  const [form, setForm] = useState<SignInDTO>({ email: "", password: "" });
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string>("");
  const [toasts, setToasts] = useState<Toast[]>([]);

  const pushToast = (type: Toast["type"], message: string) => {
    const id = Date.now();
    setToasts((t) => [...t, { id, type, message }]);
    setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id));
    }, 4000);
  };

  const dismissToast = (id: number) =>
    setToasts((t) => t.filter((x) => x.id !== id));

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

      if (accessToken && refreshToken) {
        await setAuthCookies(accessToken, refreshToken);
      }

      setStatus("success");
      pushToast("success", "Logged in successfully.");

      setTimeout(() => {
        redirect("/");
      }, 1000);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Login failed";
      setStatus("error");
      setError(message);
      pushToast("error", message);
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
      <ToastStack toasts={toasts} onDismiss={dismissToast} />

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
          className="rounded-lg border border-white/10 p-8"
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
                className="w-full rounded-md bg-transparent border border-white/15 px-3 py-2.5 text-sm outline-none focus:border-[#ff5a1f] transition-colors"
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
                className="w-full rounded-md bg-transparent border border-white/15 px-3 py-2.5 text-sm outline-none focus:border-[#ff5a1f] transition-colors"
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
              style={{ background: colors.ember, color: colors.ash }}
            >
              {status === "loading" ? "Logging in..." : "Log in"}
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
