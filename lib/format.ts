/**
 * Number formatting for detection results.
 *
 * Deliberately NOT a client module. `lib/dashboard-data.ts` carries "use client"
 * for its hooks, which turns every export into a client reference — importing a
 * helper from there into a Server Component (the upload detail page is one)
 * fails at runtime with "Attempted to call X() from the server but X is on the
 * client". Pure helpers used by both server and client belong in a module with
 * no directive at all.
 */

/**
 * Accuracy arrives either as a fraction (0.93) or a percentage (93); the backend
 * has used both, so normalise before formatting.
 */
export function formatAccuracy(accuracy: number): string {
  const percent = accuracy <= 1 ? accuracy * 100 : accuracy;
  return `${percent.toFixed(1)}%`;
}
