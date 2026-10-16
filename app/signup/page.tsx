"use client";

import { useState, ChangeEvent, FormEvent } from "react";
import { Flame } from "lucide-react";
import { API_URL } from "../config/config";
import { useToast } from "@/components/provider/ToastProvider";

import { colors } from "@/lib/theme";

interface RegisterForm {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
}

type Status = "idle" | "loading" | "error" | "success";

export default function Signup() {
  const [form, setForm] = useState<RegisterForm>({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
  });
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string>("");
  const { toast } = useToast();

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
      toast("success", "Account created successfully.");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Registration failed";
      setStatus("error");
      setError(message);
      toast("error", message);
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
          className="rounded-lg border border-line p-8"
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
                    className="w-full rounded-md bg-transparent border border-line-strong px-3 py-2.5 text-sm outline-none focus:border-ember transition-colors"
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
                    className="w-full rounded-md bg-transparent border border-line-strong px-3 py-2.5 text-sm outline-none focus:border-ember transition-colors"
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
                  className="w-full rounded-md bg-transparent border border-line-strong px-3 py-2.5 text-sm outline-none focus:border-ember transition-colors"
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
                  className="w-full rounded-md bg-transparent border border-line-strong px-3 py-2.5 text-sm outline-none focus:border-ember transition-colors"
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
                  className="mt-0.5 accent-ember"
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
                style={{ background: colors.ember, color: colors.ink }}
              >
                {status === "loading" ? "Creating..." : "Create account"}
              </button>
            </form>
          )}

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
