"use client";
import { useState } from "react";
import { Flame, Menu, Moon, Sun, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { colors } from "@/lib/theme";
import { useAuth } from "./provider/AuthProvider";
import { useTheme } from "./provider/ThemeProvider";
import { LogoutButton } from "./LogoutButton";
import {
  UserContextType,
  UserPayloadType,
  useUser,
} from "./provider/UserProvider";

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
    <Link
      href="/dashboard"
      title="Go to dashboard"
      aria-label="Go to dashboard"
      className="flex items-center gap-3 rounded-full border border-line py-1.5 pl-1.5 pr-4 min-w-0 transition-colors hover:border-line-strong"
      style={{ background: "var(--fw-surface-soft)" }}
    >
      <div
        className={`${compact ? "w-10 h-10" : "w-9 h-9"} shrink-0 rounded-full flex items-center justify-center text-xs font-bold`}
        style={{
          background: `linear-gradient(135deg, ${colors.ember}, #ff8a4c)`,
          color: colors.ink,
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
          className="text-[11px] truncate max-w-45"
          style={{ color: colors.smoke }}
        >
          {user.email}
        </span>
      </div>
    </Link>
  );
}

function AuthLinks({ mobile = false }: { mobile?: boolean }) {
  return mobile ? (
    <>
      <a
        href="/login"
        className="text-sm py-2 text-center border border-line-strong rounded-md"
        style={{ color: colors.paper }}
      >
        Log in
      </a>
      <a
        href="/signup"
        className="text-sm py-2 text-center rounded-md font-medium"
        style={{ background: colors.ember, color: colors.ink }}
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
        style={{ background: colors.ember, color: colors.ink }}
      >
        Sign up
      </a>
    </>
  );
}

function ThemeToggle({ mobile = false }: { mobile?: boolean }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`flex items-center justify-center rounded-full border border-line transition-colors hover:border-line-strong ${
        mobile ? "gap-2 py-2 text-sm" : "h-9 w-9"
      }`}
      style={{ color: colors.paper }}
    >
      {isDark ? <Sun size={16} /> : <Moon size={16} />}
      {mobile && <span>{isDark ? "Light mode" : "Dark mode"}</span>}
    </button>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";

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
      className="sticky top-0 z-50 border-b border-line backdrop-blur"
      style={{
        background: "var(--fw-blur-bg)",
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
          {isHome &&
            links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="hover:text-paper transition-colors"
              >
                {l.label}
              </a>
            ))}
        </nav>

        {/* Desktop Auth / User Info */}
        <div className="hidden sm:flex items-center gap-3">
          <ThemeToggle />
          {isAuthenticated && user ? (
            <>
              <UserChip user={user} initials={initials} />
              <LogoutButton
                showLabel={false}
                className="h-9 w-9 shrink-0 flex items-center justify-center rounded-full border border-line transition-colors hover:border-line-strong"
                style={{ color: colors.paper }}
              />
            </>
          ) : (
            <AuthLinks />
          )}
        </div>

        <button
          className="sm:hidden relative w-5.5 h-5.5"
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
            className={`border-t border-line px-6 py-4 space-y-4 transition-transform duration-300 ease-out ${
              open ? "translate-y-0" : "-translate-y-2"
            }`}
            style={{ background: colors.char }}
          >
            <nav
              className="flex flex-col gap-3 text-sm"
              style={{ color: colors.smoke }}
            >
              {isHome &&
                links.map((l) => (
                  <a
                    key={l.label}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="hover:text-paper"
                  >
                    {l.label}
                  </a>
                ))}
            </nav>

            {/* Mobile Auth / User Info */}
            <div className="flex flex-col gap-2 pt-2">
              <ThemeToggle mobile />
              {isAuthenticated && user ? (
                <>
                  <UserChip user={user} initials={initials} compact />
                  <LogoutButton
                    className="flex items-center justify-center gap-2 py-2 text-sm border border-line-strong rounded-md"
                    style={{ color: colors.paper }}
                  />
                </>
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
