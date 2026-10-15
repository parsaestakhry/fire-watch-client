"use client";

/**
 * Shared data layer for the authenticated dashboard surfaces.
 *
 * There is no dashboard-specific endpoint on the backend, so this mirrors what
 * the dashboard has always done by hand: list the user's uploads, then fan out
 * one job lookup per upload and flatten the results.
 *
 * The DTOs and the alert rules live in lib/alerts.ts.
 */

import { useCallback, useEffect, useState } from "react";
import { API_URL } from "@/app/config/config";
import { getSession, verifySession } from "@/lib/session";
import type { UploadDTO, UploadJobDTO } from "@/lib/alerts";

export type { UploadDTO, UploadJobDTO };

export interface DashboardData {
  uploads: UploadDTO[];
  jobs: UploadJobDTO[];
  isLoading: boolean;
  error: string;
}

/** Timestamps are created on write, so a string only means it is unparsed. */
type RawUpload = Omit<UploadDTO, "created_at"> & { created_at: string | Date };

/**
 * Resolve the caller's session and load every upload plus its job history.
 * Throws with a user-facing message when the caller is signed out.
 */
export async function fetchDashboardData(): Promise<{
  uploads: UploadDTO[];
  jobs: UploadJobDTO[];
}> {
  const [session, user] = await Promise.all([getSession(), verifySession()]);

  if (!session?.access_token || !user) {
    throw new Error("Please sign in to view uploads.");
  }

  const headers = { Authorization: `Bearer ${session.access_token}` };

  const uploadsResponse = await fetch(
    `${API_URL}/uploads/get-uploads?id=${user.id}`,
    { headers, cache: "no-store" },
  );
  if (!uploadsResponse.ok) throw new Error("Unable to load uploads.");

  const rawUploads = (await uploadsResponse.json()) as RawUpload[];
  const uploads: UploadDTO[] = rawUploads.map((upload) => ({
    ...upload,
    created_at: new Date(String(upload.created_at)),
  }));

  // The job endpoint is keyed by upload name, so two uploads sharing a name would
  // return the exact same job documents twice and duplicate every downstream row.
  // Query each distinct name once.
  const jobNames = [...new Set(uploads.map((upload) => upload.upload_name))];

  const jobResponses = await Promise.all(
    jobNames.map((uploadName) =>
      fetch(`${API_URL}/uploads/get-upload-jobs/${encodeURIComponent(uploadName)}`, {
        headers,
        cache: "no-store",
      }),
    ),
  );
  if (jobResponses.some((response) => !response.ok)) {
    throw new Error("Unable to load processing jobs.");
  }

  const jobLists = (await Promise.all(
    jobResponses.map((response) => response.json()),
  )) as UploadJobDTO[][];

  return { uploads, jobs: jobLists.flat() };
}

type FetchOutcome =
  | { ok: true; uploads: UploadDTO[]; jobs: UploadJobDTO[] }
  | { ok: false };

interface FetchState {
  version: number;
  isLoading: boolean;
  error: string;
  uploads: UploadDTO[];
  jobs: UploadJobDTO[];
}

const INITIAL_STATE: FetchState = {
  version: 0,
  isLoading: true,
  error: "",
  uploads: [],
  jobs: [],
};

/**
 * Load dashboard data on mount and whenever a refresh is requested.
 *
 * All state is committed from the promise callback rather than the effect body,
 * so a fetch never triggers a cascading render. `version` is stored next to the
 * data purely as a staleness guard for that callback.
 */
export function useDashboardData() {
  const [state, setState] = useState<FetchState>(INITIAL_STATE);

  useEffect(() => {
    const version = state.version;

    fetchDashboardData()
      .then(
        (data): FetchOutcome => ({ ok: true, ...data }),
        (): FetchOutcome => ({ ok: false }),
      )
      .then((outcome) => {
        setState((current) => {
          // A newer refresh started while this one was in flight.
          if (current.version !== version) return current;

          return outcome.ok
            ? {
                ...current,
                uploads: outcome.uploads,
                jobs: outcome.jobs,
                error: "",
                isLoading: false,
              }
            : { ...current, error: "Unable to load uploads.", isLoading: false };
        });
      });
  }, [state.version]);

  const refresh = useCallback(() => {
    setState((current) => ({
      ...current,
      version: current.version + 1,
      isLoading: true,
      error: "",
    }));
  }, []);

  return {
    uploads: state.uploads,
    jobs: state.jobs,
    isLoading: state.isLoading,
    error: state.error,
    refresh,
  };
}

/**
 * Accuracy arrives either as a fraction (0.93) or a percentage (93); the
 * backend has used both, so normalise before formatting.
 */
export function formatAccuracy(accuracy: number): string {
  const percent = accuracy <= 1 ? accuracy * 100 : accuracy;
  return `${percent.toFixed(1)}%`;
}
