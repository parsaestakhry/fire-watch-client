"use client";
import { useState } from "react";
import { Flame, Menu, X } from "lucide-react";
import Link from "next/link";
import { useAuth } from "./provider/AuthProvider";
import {
  UserContextType,
  UserPayloadType,
  useUser,
} from "./provider/UserProvider";

const colors = {
  ash: "#0e0d0c",
  char: "#17140f",
  smoke: "#a89f92",
  paper: "#efe6d8",
  ember: "#ff5a1f",
};

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const auth = useAuth() as { isAuthenticated?: boolean } | undefined;
  const isAuthenticated = auth?.isAuthenticated ?? false;
  const user = useUser() as unknown as UserContextType;

  const links = [
    { label: "How it works", href: "#how" },
    { label: "Sample output", href: "#results" },
    { label: "Specs", href: "#specs" },
  ];

  return (
    <header
      className="sticky top-0 z-50 border-b border-white/10 backdrop-blur"
      style={{
        background: "rgba(14,13,12,0.85)",
        fontFamily: "'IBM Plex Mono', monospace",
      }}
    >
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Flame size={20} color={colors.ember} fill={colors.ember} />
          <span
            className="text-lg font-semibold tracking-tight"
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              color: colors.paper,
            }}
          >
            EMBER
          </span>
        </Link>

        <nav
          className="hidden sm:flex items-center gap-8 text-sm"
          style={{ color: colors.smoke }}
        >
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              className="hover:text-[#efe6d8] transition-colors"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden sm:flex items-center gap-3">
          {isAuthenticated ? (
            <span className="text-sm" style={{ color: colors.paper }}>
              Welcome back
            </span>
          ) : (
            <>
              <a
                href="/login"
                className="text-sm px-4 py-2"
                style={{ color: colors.paper }}
              >
                Log in
              </a>
              <a
                href="/signup"
                className="rounded-full px-5 py-2 text-sm font-medium"
                style={{ background: colors.ember, color: colors.ash }}
              >
                Sign up
              </a>
            </>
          )}
        </div>

        <button
          className="sm:hidden"
          style={{ color: colors.paper }}
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div
          className="sm:hidden border-t border-white/10 px-6 py-4 space-y-4"
          style={{ background: colors.char }}
        >
          <nav
            className="flex flex-col gap-3 text-sm"
            style={{ color: colors.smoke }}
          >
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                onClick={() => setOpen(false)}
                className="hover:text-[#efe6d8]"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="flex flex-col gap-2 pt-2">
            {isAuthenticated ? (
              <span
                className="text-sm py-2 text-center"
                style={{ color: colors.paper }}
              >
                Welcome back
              </span>
            ) : (
              <>
                <a
                  href="/login"
                  className="text-sm py-2 text-center border border-white/15 rounded-md"
                  style={{ color: colors.paper }}
                >
                  Log in
                </a>
                <a
                  href="/signup"
                  className="text-sm py-2 text-center rounded-md font-medium"
                  style={{ background: colors.ember, color: colors.ash }}
                >
                  Sign up
                </a>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
