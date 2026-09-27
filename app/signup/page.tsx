"use client";

import { useState, useEffect, ChangeEvent, FormEvent } from "react";
import { Flame, CheckCircle2, XCircle, X } from "lucide-react";
import { API_URL } from "../config/config";

const colors = {
  ash: "#0e0d0c",
  char: "#17140f",
  smoke: "#a89f92",
  paper: "#efe6d8",
  ember: "#ff5a1f",
  emberDeep: "#c73e0a",
};

interface RegisterForm {
  first_name: string;
  last_name: string;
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
          style={{
            background: colors.char,
            color: colors.paper,
          }}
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

export default function Signup() {
  const [form, setForm] = useState<RegisterForm>({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
  });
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
      const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Registration failed");
      }
      setStatus("success");
      pushToast("success", "Account created successfully.");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Registration failed";
      setStatus("error");
      setError(message);
      pushToast("error", message);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-6"
      style={{
        background: colors.ash,
        color: colors.paper,
        fontFamily: "'IBM Plex Mono', monospace",
      }}
    >
      <ToastStack toasts={toasts} onDismiss={dismissToast} />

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

          {status === "success" ? (
            <p className="text-sm" style={{ color: colors.ember }}>
              Account created. You can now log in.
            </p>
          ) : (
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    className="text-xs block mb-1.5"
                    style={{ color: colors.smoke }}
                  >
                    First name
                  </label>
                  <input
                    type="text"
                    name="first_name"
                    value={form.first_name}
                    onChange={onChange}
                    placeholder="Jane"
                    minLength={5}
                    maxLength={40}
                    required
                    className="w-full rounded-md bg-transparent border border-white/15 px-3 py-2.5 text-sm outline-none focus:border-[#ff5a1f] transition-colors"
                    style={{ color: colors.paper }}
                  />
                </div>
                <div>
                  <label
                    className="text-xs block mb-1.5"
                    style={{ color: colors.smoke }}
                  >
                    Last name
                  </label>
                  <input
                    type="text"
                    name="last_name"
                    value={form.last_name}
                    onChange={onChange}
                    placeholder="Cooper"
                    minLength={5}
                    maxLength={40}
                    required
                    className="w-full rounded-md bg-transparent border border-white/15 px-3 py-2.5 text-sm outline-none focus:border-[#ff5a1f] transition-colors"
                    style={{ color: colors.paper }}
                  />
                </div>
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
                <label
                  className="text-xs block mb-1.5"
                  style={{ color: colors.smoke }}
                >
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={onChange}
                  placeholder="At least 10 characters"
                  minLength={10}
                  maxLength={100}
                  required
                  className="w-full rounded-md bg-transparent border border-white/15 px-3 py-2.5 text-sm outline-none focus:border-[#ff5a1f] transition-colors"
                  style={{ color: colors.paper }}
                />
              </div>

              <label
                className="flex items-start gap-2 text-xs pt-1"
                style={{ color: colors.smoke }}
              >
                <input
                  type="checkbox"
                  required
                  className="mt-0.5 accent-[#ff5a1f]"
                />
                I agree to the Terms of Service and Privacy Policy.
              </label>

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
                {status === "loading" ? "Creating..." : "Create account"}
              </button>
            </form>
          )}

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
