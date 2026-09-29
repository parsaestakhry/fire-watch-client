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

function UserChip({
  user,
  initials,
  compact = false,
}: {
  user: UserPayloadType;
  initials: string;
  compact?: boolean;
}) {
  return (
    <div
      className="flex items-center gap-3 rounded-full border border-white/10 py-1.5 pl-1.5 pr-4 min-w-0"
      style={{ background: "rgba(255,255,255,0.05)" }}
    >
      <div
        className={`${compact ? "w-10 h-10" : "w-9 h-9"} shrink-0 rounded-full flex items-center justify-center text-xs font-bold`}
        style={{
          background: `linear-gradient(135deg, ${colors.ember}, #ff8a4c)`,
          color: colors.ash,
          boxShadow: "0 0 0 2px rgba(255,90,31,0.35)",
        }}
      >
        {initials || "U"}
      </div>
      <div className="flex flex-col min-w-0 leading-tight">
        <span
          className="text-sm font-semibold truncate"
          style={{ color: colors.paper }}
        >
          {user.first_name} {user.last_name}
        </span>
        <span
          className="text-[11px] truncate max-w-[180px]"
          style={{ color: colors.smoke }}
        >
          {user.email}
        </span>
      </div>
    </div>
  );
}

function AuthLinks({ mobile = false }: { mobile?: boolean }) {
  return mobile ? (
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
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const auth = useAuth() as { isAuthenticated?: boolean } | undefined;
  const isAuthenticated = auth?.isAuthenticated ?? false;

  const ctx = useUser() as UserContextType;
  const user = (ctx?.user ?? ctx) as UserPayloadType | undefined;

  const links = [
    { label: "How it works", href: "#how" },
    { label: "Sample output", href: "#results" },
    { label: "Specs", href: "#specs" },
  ];

  const initials =
    `${user?.first_name?.[0] || ""}${user?.last_name?.[0] || ""}`.toUpperCase();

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

        {/* Desktop Auth / User Info */}
        <div className="hidden sm:flex items-center gap-3">
          {isAuthenticated && user ? (
            <UserChip user={user} initials={initials} />
          ) : (
            <AuthLinks />
          )}
        </div>

        <button
          className="sm:hidden relative w-[22px] h-[22px]"
          style={{ color: colors.paper }}
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          <Menu
            size={22}
            className={`absolute inset-0 transition-all duration-300 ${
              open
                ? "opacity-0 rotate-90 scale-50"
                : "opacity-100 rotate-0 scale-100"
            }`}
          />
          <X
            size={22}
            className={`absolute inset-0 transition-all duration-300 ${
              open
                ? "opacity-100 rotate-0 scale-100"
                : "opacity-0 -rotate-90 scale-50"
            }`}
          />
        </button>
      </div>

      {/* Animated mobile menu */}
      <div
        className={`sm:hidden grid transition-[grid-template-rows,opacity,visibility] duration-300 ease-out ${
          open
            ? "grid-rows-[1fr] opacity-100 visible"
            : "grid-rows-[0fr] opacity-0 invisible"
        }`}
        aria-hidden={!open}
      >
        <div className="overflow-hidden">
          <div
            className={`border-t border-white/10 px-6 py-4 space-y-4 transition-transform duration-300 ease-out ${
              open ? "translate-y-0" : "-translate-y-2"
            }`}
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

            {/* Mobile Auth / User Info */}
            <div className="flex flex-col gap-2 pt-2">
              {isAuthenticated && user ? (
                <UserChip user={user} initials={initials} compact />
              ) : (
                <AuthLinks mobile />
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
