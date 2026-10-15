"use client";

/**
 * Chrome shared by every authenticated dashboard route: sidebar, topbar, and the
 * mobile drawer. Page content is passed as children, and page-specific topbar
 * controls via `actions`.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { ReactNode } from "react";
import {
  Bell,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Video,
  X,
  Flame,
} from "lucide-react";

const colors = {
  ash: "#0e0d0c",
  char: "#17140f",
  smoke: "#a89f92",
  paper: "#efe6d8",
  ember: "#ff5a1f",
};

const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Alerts", href: "/dashboard/alerts", icon: Bell },
  { label: "Feeds", href: "#", icon: Video, disabled: true },
  { label: "Settings", href: "#", icon: Settings, disabled: true },
];

export function DashboardShell({
  title,
  statusText,
  actions,
  children,
}: {
  title: string;
  statusText?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div
      className="min-h-screen flex"
      style={{
        background: colors.ash,
        color: colors.paper,
        fontFamily: "'IBM Plex Mono', monospace",
      }}
    >
      {/* SIDEBAR */}
      <aside
        className={`fixed sm:static z-40 inset-y-0 left-0 w-60 border-r border-white/10 flex flex-col transition-transform sm:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ background: colors.char }}
      >
        <div className="flex items-center gap-2 px-6 py-5 border-b border-white/10">
          <Flame size={20} color={colors.ember} fill={colors.ember} />
          <Link
            href="/"
            className="text-lg font-semibold tracking-tight"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            EMBER
          </Link>
        </div>

        <nav className="flex-1 px-3 py-6 space-y-1">
          {NAV_ITEMS.map(({ label, href, icon: Icon, disabled }) => {
            const active = !disabled && pathname === href;

            const content = (
              <>
                <Icon size={16} />
                {label}
              </>
            );

            if (disabled) {
              return (
                <span
                  key={label}
                  aria-disabled="true"
                  title="Not implemented yet"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm cursor-not-allowed"
                  style={{ color: "rgba(168,159,146,0.5)" }}
                >
                  {content}
                </span>
              );
            }

            return (
              <Link
                key={label}
                href={href}
                onClick={() => setSidebarOpen(false)}
                aria-current={active ? "page" : undefined}
                className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors"
                style={{
                  background: active ? "rgba(255,90,31,0.12)" : "transparent",
                  color: active ? colors.ember : colors.smoke,
                }}
              >
                {content}
              </Link>
            );
          })}
        </nav>

        <div className="px-3 py-4 border-t border-white/10">
          <Link
            href="/login"
            className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm"
            style={{ color: colors.smoke }}
          >
            <LogOut size={16} />
            Log out
          </Link>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 sm:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* MAIN */}
      <div className="flex-1 min-w-0">
        <header
          className="flex items-center justify-between gap-4 px-6 py-4 border-b border-white/10 sticky top-0 z-20"
          style={{ background: "rgba(14,13,12,0.9)" }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              className="sm:hidden shrink-0"
              style={{ color: colors.paper }}
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle sidebar"
              aria-expanded={sidebarOpen}
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h1
              className="text-lg font-semibold truncate"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              {title}
            </h1>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            {statusText && (
              <div
                className="hidden sm:flex items-center gap-2 text-xs"
                style={{ color: colors.smoke }}
              >
                {statusText}
              </div>
            )}
            {actions}
          </div>
        </header>

        <main className="px-6 py-8 space-y-8 max-w-6xl">{children}</main>
      </div>
    </div>
  );
}
