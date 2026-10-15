/**
 * Alert rules.
 *
 * The backend has no alerts table, endpoint, or schema — a "detection" only
 * exists as an `Ember` job document whose `top_class` the YOLO model reported.
 * An alert is therefore a processed job the model flagged as fire or smoke.
 *
 * This module is deliberately dependency-free (types and pure functions only)
 * so the selection rules stay in one reviewable place.
 */

/** A row from the Postgres `uploads` table. */
export interface UploadDTO {
  id: number;
  upload_path: string;
  upload_name: string;
  user_id: number;
  created_at: Date;
}

/** Shape of an `Ember` document returned by /uploads/get-upload-jobs/:name. */
export interface UploadJobDTO {
  _id: string;
  upload_name: string;
  job_id: string;
  frames: number;
  top_class: string;
  overall_accuracy: number;
}

export type AlertClass = "fire" | "smoke";

export interface Alert {
  /** Acknowledgement identity: `<upload_name>::<job_id>`. */
  id: string;
  jobId: string;
  /** Foreign key back to the upload the job belongs to, when unambiguous. */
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
  /** Same instant as `detectedAt`, or 0 when unknown — used for sorting. */
  detectedAtMs: number;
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
 * Find the upload a name refers to, but only when it is unambiguous.
 *
 * Job results are keyed by `upload_name`, and the backend does not enforce that
 * names are unique. When several uploads share a name a job cannot be attributed
 * to one of them, so this returns undefined rather than offering a guess.
 */
export function findUniqueUploadByName(
  uploads: UploadDTO[],
  uploadName: string,
): UploadDTO | undefined {
  const matches = uploads.filter((upload) => upload.upload_name === uploadName);
  return matches.length === 1 ? matches[0] : undefined;
}

/**
 * Turn every fire/smoke job into an alert, newest first.
 *
 * Duplicate `(upload_name, job_id)` pairs collapse to one alert. The job
 * endpoint is keyed by upload name, so when a name is uploaded or processed more
 * than once the same job document comes back for each lookup and lands in the
 * flattened list repeatedly. Emitting it twice produced two rows sharing a React
 * key and two separate acknowledgement entries.
 */
export function deriveAlerts({
  uploads,
  jobs,
}: {
  uploads: UploadDTO[];
  jobs: UploadJobDTO[];
}): Alert[] {
  const byIdentity = new Map<string, Alert>();

  for (const job of jobs) {
    if (!isAlertClass(job.top_class)) continue;

    const id = alertId(job);
    if (byIdentity.has(id)) continue;

    const upload = findUniqueUploadByName(uploads, job.upload_name);
    const alertClass = normalizeTopClass(job.top_class) as AlertClass;

    byIdentity.set(id, {
      id,
      jobId: job.job_id,
      uploadId: upload?.id ?? null,
      uploadName: job.upload_name,
      alertClass,
      topClass: alertClass,
      accuracy: job.overall_accuracy,
      frames: job.frames,
      detectedAt: upload?.created_at ?? null,
      detectedAtMs: upload?.created_at?.getTime() ?? 0,
    });
  }

  return [...byIdentity.values()].sort((left, right) => {
    if (left.detectedAtMs !== right.detectedAtMs) {
      return right.detectedAtMs - left.detectedAtMs;
    }
    // Mongo ObjectIds sort chronologically, so this is the tiebreaker.
    return right.jobId.localeCompare(left.jobId);
  });
}

export function countAlertsByClass(alerts: Alert[], alertClass: AlertClass): number {
  return alerts.filter((alert) => alert.alertClass === alertClass).length;
}
