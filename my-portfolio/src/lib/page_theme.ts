import type { ProjectTheme } from "./projects";

/**
 * Repaints the whole page in a project's theme, or back to normal with null.
 *
 * Writes custom properties onto <html> because the fixed logo, menu and footer
 * live outside the page component and have to change with it. The accent used
 * as text flips too: the dark teal that is readable on the pale page is not
 * readable on a dark theme.
 */
export function paintPage(theme: ProjectTheme | null) {
  const { style } = document.documentElement;
  const light = theme?.ink === "light";
  style.setProperty("--page-bg", theme?.color ?? "var(--bg)");
  style.setProperty("--page-ink", light ? "var(--cream)" : "var(--ink)");
  style.setProperty("--page-accent", light ? "var(--accent)" : "var(--accent-ink)");
  style.setProperty("--page-image", theme?.image ? `url("${theme.image}")` : "none");
  style.setProperty("--page-image-opacity", theme?.image ? "1" : "0");
}
