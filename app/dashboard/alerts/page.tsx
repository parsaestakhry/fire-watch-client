"use client";

/**
 * Alerts tab.
 *
 * Alerts are derived from processed jobs (see lib/alerts.ts) because the backend
 * exposes no alerts resource. Acknowledgement is browser-local, so there is no
 * write path to the server here.
 */

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BellOff, CheckCheck, Cloudy, Flame, LoaderCircle } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { deriveAlerts, type Alert, type AlertClass } from "@/lib/alerts";
import { useDashboardData } from "@/lib/dashboard-data";
import { formatAccuracy } from "@/lib/format";
import { useAcknowledgedAlerts } from "@/lib/use-acknowledged-alerts";

const colors = {
  char: "#17140f",
  smoke: "#a89f92",
  paper: "#efe6d8",
  ember: "#ff5a1f",
  emberDeep: "#c73e0a",
};

type StateFilter = "new" | "acknowledged" | "all";
type ClassFilter = "all" | AlertClass;

const STATE_FILTERS: { id: StateFilter; label: string }[] = [
  { id: "new", label: "New" },
  { id: "acknowledged", label: "Acknowledged" },
  { id: "all", label: "All" },
];

const CLASS_FILTERS: { id: ClassFilter; label: string }[] = [
  { id: "all", label: "All classes" },
  { id: "fire", label: "Fire" },
  { id: "smoke", label: "Smoke" },
];

/**
 * Local to this page, matching the inline `<style>` the dashboard uses for its
 * modals. Press feedback is instant (no state), while acknowledgement is
 * confirmed by a one-shot animation on the row that changed.
 */
function AnimationStyles() {
  return (
    <style>{`
      @keyframes pressScale { from { transform: scale(1); } to { transform: scale(0.94); } }
      .press-scale:active { animation: pressScale 0.1s ease-out forwards; }

      @keyframes pressRing {
        0%   { box-shadow: 0 0 0 0 rgba(255,90,31,0.5); transform: scale(0.94); }
        70%  { box-shadow: 0 0 0 7px rgba(255,90,31,0); }
        100% { box-shadow: 0 0 0 0 rgba(255,90,31,0); transform: scale(1); }
      }
      .press-ring { animation: pressRing 0.45s ease-out both; }

      @keyframes rowAck {
        0%   { background-color: rgba(255,90,31,0.22); }
        100% { background-color: transparent; }
      }
      .row-ack { animation: rowAck 0.7s ease-out forwards; }

      @media (prefers-reduced-motion: reduce) {
        .press-scale:active,
        .press-ring,
        .row-ack { animation: none; }
      }
    `}</style>
  );
}

function FilterButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="rounded-md border px-3 py-1.5 text-xs transition-colors"
      style={{
        borderColor: active ? colors.ember : "rgba(255,255,255,0.15)",
        background: active ? "rgba(255,90,31,0.12)" : "transparent",
        color: active ? colors.ember : colors.smoke,
      }}
    >
      {children}
    </button>
  );
}

function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <div
      className="rounded-lg border border-white/10 p-5"
      style={{ background: colors.char }}
    >
      <div
        className="text-2xl"
        style={{ fontFamily: "'Space Grotesk', sans-serif", color: colors.ember }}
      >
        {value}
      </div>
      <div className="text-xs mt-1" style={{ color: colors.smoke }}>
        {label}
      </div>
    </div>
  );
}

function AlertRow({
  alert,
  acknowledged,
  justToggled,
  onToggle,
}: {
  alert: Alert;
  acknowledged: boolean;
  justToggled: boolean;
  onToggle: () => void;
}) {
  const isFire = alert.alertClass === "fire";
  const accent = isFire ? colors.ember : "#e0a83c";
  const Icon = isFire ? Flame : Cloudy;

  return (
    <article
      className={`grid gap-4 border-b border-white/5 px-5 py-4 sm:grid-cols-[auto_1fr_auto] sm:items-center ${
        justToggled ? "row-ack" : ""
      }`}
      style={{ background: acknowledged ? "transparent" : "rgba(255,90,31,0.05)" }}
    >
      <div
        className="flex h-9 w-9 items-center justify-center rounded-full"
        style={{ background: `${accent}22` }}
      >
        <Icon size={17} color={accent} />
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="text-xs px-2 py-0.5 rounded uppercase tracking-wide"
            style={{ background: `${accent}22`, color: accent }}
          >
            {alert.alertClass}
          </span>
          <span
            className="truncate text-sm"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            {alert.uploadName}
          </span>
          {!acknowledged && (
            <span
              className="text-[10px] px-1.5 py-0.5 rounded border"
              style={{ borderColor: colors.ember, color: colors.ember }}
            >
              NEW
            </span>
          )}
        </div>
        <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs" style={{ color: colors.smoke }}>
          <span>{formatAccuracy(alert.accuracy)} confidence</span>
          <span>·</span>
          <span>{alert.frames.toLocaleString()} frames</span>
          <span>·</span>
          <span className="break-all">job {alert.jobId}</span>
          {alert.detectedAt && (
            <>
              <span>·</span>
              <span>{alert.detectedAt.toLocaleString()}</span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:justify-end">
        {alert.uploadId !== null && (
          <Link
            href={`/dashboard/uploads/${alert.uploadId}`}
            className="press-scale rounded-md border border-white/15 px-3 py-1.5 text-xs transition-colors hover:border-[#ff5a1f] hover:text-[#ff5a1f]"
            style={{ color: colors.paper }}
          >
            View video
          </Link>
        )}
        <button
          type="button"
          onClick={onToggle}
          className={`press-scale inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs transition-colors ${
            justToggled ? "press-ring" : ""
          }`}
          style={{
            borderColor: acknowledged ? "rgba(255,255,255,0.15)" : colors.ember,
            color: acknowledged ? colors.smoke : colors.ember,
          }}
        >
          {acknowledged ? <CheckCheck size={13} /> : <BellOff size={13} />}
          {acknowledged ? "Acknowledged" : "Acknowledge"}
        </button>
      </div>
    </article>
  );
}

export default function AlertsPage() {
  const { uploads, jobs, isLoading, error } = useDashboardData();
  const ack = useAcknowledgedAlerts();

  const [stateFilter, setStateFilter] = useState<StateFilter>("new");
  const [classFilter, setClassFilter] = useState<ClassFilter>("all");
  /**
   * Which row is playing its confirmation, and what it became. The flash only
   * makes sense when acknowledging: un-acknowledging returns the row to its
   * highlighted "new" background, so fading to transparent would be wrong.
   */
  const [toggleFeedback, setToggleFeedback] = useState<{
    alertId: string;
    acknowledged: boolean;
  } | null>(null);
  const toggleTimer = useRef<number | null>(null);
  /** Mirrors the latest `ack` so the toggle handler needs no re-creation. */
  const ackRef = useRef(ack);

  useEffect(() => {
    ackRef.current = ack;
  }, [ack]);

  useEffect(
    () => () => {
      if (toggleTimer.current !== null) window.clearTimeout(toggleTimer.current);
    },
    [],
  );

  const handleToggle = useCallback(
    (alertId: string) => {
      // `ack` is a fresh object each render; depend on the stable callbacks only.
      const acknowledged = !ackRef.current.isAcknowledged(alertId);
      ackRef.current.toggle(alertId);

      setToggleFeedback({ alertId, acknowledged });
      if (toggleTimer.current !== null) window.clearTimeout(toggleTimer.current);
      toggleTimer.current = window.setTimeout(() => setToggleFeedback(null), 700);
    },
    [],
  );

  const alerts = useMemo(() => deriveAlerts({ uploads, jobs }), [uploads, jobs]);

  // Split once instead of testing every alert on each pass below.
  const { newAlerts, acknowledgedAlerts } = useMemo(() => {
    const fresh: Alert[] = [];
    const done: Alert[] = [];
    for (const alert of alerts) {
      if (ack.isAcknowledged(alert.id)) done.push(alert);
      else fresh.push(alert);
    }
    return { newAlerts: fresh, acknowledgedAlerts: done };
  }, [alerts, ack]);

  const fireCount = alerts.filter((alert) => alert.alertClass === "fire").length;
  const smokeCount = alerts.length - fireCount;

  // Before storage is read every alert would look new, so show the unfiltered
  // list for that first paint instead of an empty "New" tab.
  const effectiveStateFilter: StateFilter = ack.isReady ? stateFilter : "all";

  const visibleAlerts =
    effectiveStateFilter === "all"
      ? alerts
      : effectiveStateFilter === "new"
        ? newAlerts
        : acknowledgedAlerts;

  const classFilteredAlerts =
    classFilter === "all"
      ? visibleAlerts
      : visibleAlerts.filter((alert) => alert.alertClass === classFilter);

  const stateCounts: Record<StateFilter, number> = {
    new: ack.isReady ? newAlerts.length : alerts.length,
    acknowledged: ack.isReady ? acknowledgedAlerts.length : 0,
    all: alerts.length,
  };

  const visibleNewCount =
    effectiveStateFilter === "acknowledged" ? 0 : newAlerts.length;

  const statusText = isLoading
    ? "Loading alerts..."
    : error
      ? error
      : `${alerts.length.toLocaleString()} alerts · ${newAlerts.length.toLocaleString()} new`;

  return (
    <DashboardShell
      title="Alerts"
      statusText={statusText}
      actions={
        <button
          type="button"
          onClick={() => ack.acknowledgeAll(classFilteredAlerts.map((a) => a.id))}
          disabled={isLoading || visibleNewCount === 0}
          className="press-scale inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-medium disabled:opacity-40"
          style={{ background: colors.ember, color: "#0e0d0c" }}
        >
          <CheckCheck size={15} />
          Acknowledge {visibleNewCount > 0 ? visibleNewCount : ""}
        </button>
      }
    >
      <AnimationStyles />

      {/* SUMMARY */}
      <div className="grid sm:grid-cols-4 gap-4">
        <StatCard
          value={isLoading ? "—" : alerts.length.toLocaleString()}
          label="detections raised"
        />
        <StatCard
          value={isLoading ? "—" : ack.isReady ? newAlerts.length.toLocaleString() : "—"}
          label="awaiting acknowledgement"
        />
        <StatCard
          value={isLoading ? "—" : fireCount.toLocaleString()}
          label="fire alerts"
        />
        <StatCard
          value={isLoading ? "—" : smokeCount.toLocaleString()}
          label="smoke alerts"
        />
      </div>

      {/* FILTERS */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {STATE_FILTERS.map((filter) => (
            <FilterButton
              key={filter.id}
              active={effectiveStateFilter === filter.id}
              onClick={() => setStateFilter(filter.id)}
            >
              {filter.label}
              <span className="ml-1.5" style={{ opacity: 0.7 }}>
                {stateCounts[filter.id]}
              </span>
            </FilterButton>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {CLASS_FILTERS.map((filter) => (
            <FilterButton
              key={filter.id}
              active={classFilter === filter.id}
              onClick={() => setClassFilter(filter.id)}
            >
              {filter.label}
            </FilterButton>
          ))}
        </div>
      </div>

      {/* LIST */}
      <div
        className="rounded-lg border border-white/10 overflow-hidden"
        style={{ background: colors.char }}
      >
        <div className="px-5 py-3 text-sm border-b border-white/10">
          Detection alerts
        </div>

        {isLoading || !ack.isReady ? (
          <p
            className="flex items-center gap-2 px-5 py-6 text-sm"
            style={{ color: colors.smoke }}
          >
            <LoaderCircle size={14} className="animate-spin" />
            Loading alerts...
          </p>
        ) : error ? (
          <p className="px-5 py-6 text-sm" style={{ color: colors.smoke }}>
            {error}
          </p>
        ) : alerts.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <Cloudy size={22} color={colors.smoke} className="mx-auto" />
            <p className="mt-3 text-sm">No alerts yet.</p>
            <p className="mt-1 text-xs" style={{ color: colors.smoke }}>
              Alerts appear when the model reports fire or smoke in a processed
              video.
            </p>
            <Link
              href="/dashboard"
              className="mt-4 inline-block rounded-md px-4 py-2 text-xs font-medium"
              style={{ background: colors.ember, color: "#0e0d0c" }}
            >
              Upload and process a video
            </Link>
          </div>
        ) : classFilteredAlerts.length === 0 ? (
          <p className="px-5 py-6 text-sm" style={{ color: colors.smoke }}>
            No alerts match these filters.
          </p>
        ) : (
          classFilteredAlerts.map((alert, index) => (
            <AlertRow
              // Alert ids are deduplicated upstream, but two uploads sharing a
              // name can still resolve to the same id, so fold in the position.
              key={`${alert.id}#${index}`}
              alert={alert}
              acknowledged={ack.isAcknowledged(alert.id)}
              justToggled={
                toggleFeedback?.acknowledged === true &&
                toggleFeedback.alertId === alert.id
              }
              onToggle={() => handleToggle(alert.id)}
            />
          ))
        )}
      </div>

      {!isLoading && alerts.length > 0 && (
        <p className="text-xs leading-relaxed" style={{ color: colors.smoke }}>
          A fire or smoke classification from a processed video is treated as an
          alert. Acknowledgement is stored in this browser only — it is not shared
          across devices and does not change the detection record.
        </p>
      )}
    </DashboardShell>
  );
}
