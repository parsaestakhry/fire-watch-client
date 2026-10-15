/**
 * Alert derivation.
 *
 * The backend has no alerts table, endpoint, or schema — a "detection" only
 * exists as an `Ember` job document whose `top_class` the YOLO model reported.
 * An alert is therefore a processed job the model flagged as fire or smoke.
 *
 * Deriving here (rather than in the dashboard component) keeps the rule in one
 * testable place.
 */

import type { DashboardData, UploadDTO, UploadJobDTO } from "./dashboard-data";

export type AlertClass = "fire" | "smoke";

export interface Alert {
  /** `job_id` plus upload name — unique per processed run. */
  id: string;
  jobId: string;
  /** Foreign key back to the upload the job belongs to. */
  uploadId: number | null;
  uploadName: string;
  alertClass: AlertClass;
  /** Raw backend value, normalised for display. */
  topClass: string;
  accuracy: number;
  frames: number;
  /**
   * Jobs carry no timestamp of their own, so the upload's `created_at` stands in
   * for "when this result became available".
   */
  detectedAt: Date | null;
}

/**
 * The backend's own `top_class` union has a known trailing-space typo
 * (`'fire '`), so compare and store trimmed values.
 */
export function normalizeTopClass(topClass: string): string {
  return topClass.trim().toLowerCase();
}

export function isAlertClass(topClass: string): topClass is AlertClass {
  const normalized = normalizeTopClass(topClass);
  return normalized === "fire" || normalized === "smoke";
}

function alertId(job: UploadJobDTO): string {
  return `${job.upload_name}::${job.job_id}`;
}

/**
 * Turn every fire/smoke job into an alert, newest first.
 * Jobs for uploads the user no longer has are skipped.
 */
export function deriveAlerts({ uploads, jobs }: Pick<DashboardData, "uploads" | "jobs">): Alert[] {
  const uploadsByName = new Map<string, UploadDTO>();
  for (const upload of uploads) {
    // First occurrence wins; the backend does not enforce unique upload names.
    if (!uploadsByName.has(upload.upload_name)) {
      uploadsByName.set(upload.upload_name, upload);
    }
  }

  const alerts = jobs
    .filter((job) => isAlertClass(job.top_class))
    .map((job): Alert => {
      const upload = uploadsByName.get(job.upload_name);
      return {
        id: alertId(job),
        jobId: job.job_id,
        uploadId: upload?.id ?? null,
        uploadName: job.upload_name,
        alertClass: normalizeTopClass(job.top_class) as AlertClass,
        topClass: normalizeTopClass(job.top_class),
        accuracy: job.overall_accuracy,
        frames: job.frames,
        detectedAt: upload?.created_at ?? null,
      };
    });

  return alerts.sort((left, right) => {
    const leftTime = left.detectedAt?.getTime() ?? 0;
    const rightTime = right.detectedAt?.getTime() ?? 0;
    if (leftTime !== rightTime) return rightTime - leftTime;
    // Mongo ObjectIds sort chronologically, so this is the tiebreaker.
    return right.jobId.localeCompare(left.jobId);
  });
}

export function countAlertsByClass(alerts: Alert[], alertClass: AlertClass): number {
  return alerts.filter((alert) => alert.alertClass === alertClass).length;
}
