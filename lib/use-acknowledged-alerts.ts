"use client";

/**
 * Acknowledged-alert state, persisted per browser.
 *
 * The backend records detections but has no concept of read/unread, so
 * acknowledgement is client-side only. It is keyed by the derived alert id
 * (`<upload_name>::<job_id>`), which stays stable across refetches.
 *
 * localStorage is an external store, so this uses `useSyncExternalStore`:
 * `getServerSnapshot` reports "nothing acknowledged" during SSR and hydration,
 * then React re-syncs from `getSnapshot` once hydrated. That avoids writing
 * state from an effect and avoids a hydration mismatch.
 */

import { useCallback, useMemo, useSyncExternalStore } from "react";

const STORAGE_KEY = "ember.acknowledged-alerts";

const EMPTY: ReadonlySet<string> = new Set();

interface StoreState {
  raw: string | null;
  ids: ReadonlySet<string>;
}

let state: StoreState = { raw: null, ids: EMPTY };
const listeners = new Set<() => void>();

/** Read safely: localStorage throws in private mode and is absent during SSR. */
function readRaw(): string | null {
  if (typeof window === "undefined") return null;

  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function parse(raw: string | null): ReadonlySet<string> {
  if (!raw) return EMPTY;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;

    const ids = parsed.filter((id): id is string => typeof id === "string");
    return ids.length > 0 ? new Set(ids) : EMPTY;
  } catch {
    return EMPTY;
  }
}

function syncFromStorage(): void {
  const raw = readRaw();
  if (raw === state.raw) return;

  // getSnapshot must return a cached reference between changes, so only rebuild
  // when the underlying string actually differs.
  state = { raw, ids: parse(raw) };
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  if (listeners.size === 0 && typeof window !== "undefined") {
    // `storage` fires only in other tabs, which is exactly the cross-tab case.
    window.addEventListener("storage", syncFromStorage);
  }

  listeners.add(listener);
  syncFromStorage();

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && typeof window !== "undefined") {
      window.removeEventListener("storage", syncFromStorage);
    }
  };
}

function getSnapshot(): ReadonlySet<string> {
  return state.ids;
}

/** During SSR and hydration nothing is acknowledged, so markup stays stable. */
function getServerSnapshot(): ReadonlySet<string> {
  return EMPTY;
}

function commit(next: Set<string>): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
  } catch {
    // Storage unavailable or full — apply in memory for this session only.
  }
  syncFromStorage();
}

export interface AcknowledgedAlerts {
  /** False until the client store has been read. */
  isReady: boolean;
  isAcknowledged: (id: string) => boolean;
  acknowledge: (id: string) => void;
  unacknowledge: (id: string) => void;
  toggle: (id: string) => void;
  acknowledgeAll: (ids: string[]) => void;
  clearAll: () => void;
}

export function useAcknowledgedAlerts(): AcknowledgedAlerts {
  const acknowledged = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const isReady = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  const acknowledge = useCallback((id: string) => {
    if (state.ids.has(id)) return;
    commit(new Set([...state.ids, id]));
  }, []);

  const unacknowledge = useCallback((id: string) => {
    if (!state.ids.has(id)) return;
    const next = new Set(state.ids);
    next.delete(id);
    commit(next);
  }, []);

  const toggle = useCallback((id: string) => {
    const next = new Set(state.ids);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    commit(next);
  }, []);

  const acknowledgeAll = useCallback((ids: string[]) => {
    if (ids.length === 0) return;
    commit(new Set([...state.ids, ...ids]));
  }, []);

  const clearAll = useCallback(() => commit(new Set()), []);

  return useMemo(
    () => ({
      isReady,
      isAcknowledged: (id: string) => acknowledged.has(id),
      acknowledge,
      unacknowledge,
      toggle,
      acknowledgeAll,
      clearAll,
    }),
    [isReady, acknowledged, acknowledge, unacknowledge, toggle, acknowledgeAll, clearAll],
  );
}
