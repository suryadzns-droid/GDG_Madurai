/**
 * Projection used to render /images/venue/tamil-nadu-3d.webp.
 * The image was generated from the real Tamil Nadu boundary with an
 * equirectangular projection (longitude scaled by cos 10.8°). These
 * constants must match that render, so a lat/lng can be placed on it.
 */
export const TN_IMAGE = {
  src: "/images/venue/tamil-nadu-3d.webp",
  width: 1113,
  height: 1473,
  pad: 70,
  scale: 232,
  kx: 0.9822872507286887,
  lon0: 76.15,
  lat1: 13.6,
} as const;

/** Board (vintage map) coordinate system, in SVG units. */
export const BOARD = { width: 1000, height: 480 } as const;

/** Where the Tamil Nadu image sits on the board, as % of the board. */
export const TN_ON_BOARD = (() => {
  const top = 2;
  const heightPct = 96;
  const widthPct =
    ((heightPct / 100) * BOARD.height * (TN_IMAGE.width / TN_IMAGE.height) * 100) / BOARD.width;
  const left = 63;
  return { left, top, width: widthPct, height: heightPct };
})();

/** lat/lng → position on the Tamil Nadu image, in % of the image. */
export function projectOnTamilNadu(lat: number, lng: number) {
  const x = (lng - TN_IMAGE.lon0) * TN_IMAGE.kx * TN_IMAGE.scale + TN_IMAGE.pad;
  const y = (TN_IMAGE.lat1 - lat) * TN_IMAGE.scale + TN_IMAGE.pad;
  return { x: (x / TN_IMAGE.width) * 100, y: (y / TN_IMAGE.height) * 100 };
}

/** lat/lng → position on the whole board, in % of the board. */
export function projectOnBoard(lat: number, lng: number) {
  const p = projectOnTamilNadu(lat, lng);
  return {
    x: TN_ON_BOARD.left + (p.x / 100) * TN_ON_BOARD.width,
    y: TN_ON_BOARD.top + (p.y / 100) * TN_ON_BOARD.height,
  };
}

/** Small deterministic PRNG so server and client render identical decorations. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const r1 = (n: number) => Math.round(n * 10) / 10;
