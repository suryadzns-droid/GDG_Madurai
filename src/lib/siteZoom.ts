/**
 * The whole site is rendered at 110% on desktop via CSS `zoom` on <html>
 * (see --site-zoom in globals.css). getBoundingClientRect / clientX report
 * screen pixels, while CSS lengths and transforms are in page pixels, so
 * divide screen-pixel distances by this before using them as CSS values.
 */
export function siteZoom(): number {
  if (typeof window === "undefined") return 1;
  const z = parseFloat(getComputedStyle(document.documentElement).zoom);
  return Number.isFinite(z) && z > 0 ? z : 1;
}
