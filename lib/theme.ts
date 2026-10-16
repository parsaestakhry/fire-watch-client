/**
 * Shared theme tokens.
 *
 * The values resolve to the CSS custom properties declared in
 * `app/globals.css`, so inline styles written against them (e.g.
 * `style={{ color: colors.paper }}`) automatically follow the active
 * light/dark theme.
 */
export const colors = {
  /** Page background. */
  ash: "var(--fw-page)",
  /** Raised surface (cards, panels, modals). */
  char: "var(--fw-surface)",
  /** Secondary / muted text. */
  smoke: "var(--fw-smoke)",
  /** Primary text. */
  paper: "var(--fw-paper)",
  /** Accent. */
  ember: "var(--fw-ember)",
  /** Deeper accent, used for borders and error states. */
  emberDeep: "var(--fw-ember-deep)",
  /** Foreground that sits on top of an ember background. */
  ink: "var(--fw-ink)",
} as const;

export type Theme = "dark" | "light";

export const THEME_STORAGE_KEY = "ember.theme";

/**
 * Blocking snippet rendered in <head> so the correct theme is applied before
 * the first paint, avoiding a flash of the wrong theme. Kept dependency-free
 * because it runs before React hydrates.
 */
export const themeInitScript = `(function(){try{var k="${THEME_STORAGE_KEY}";var s=localStorage.getItem(k);var t=s==="light"||s==="dark"?s:(window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");document.documentElement.setAttribute("data-theme",t);}catch(e){}})();`;
