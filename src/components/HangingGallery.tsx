import React from "react";

/* ------------------------------------------------------------------ */
/* Madurai memories hanging from a festive rope across the hero video  */
/* ------------------------------------------------------------------ */

interface Photo {
  src: string;
  caption: string;
  alt: string;
}

const PHOTOS = {
  meenakshi: {
    src: "/images/madurai/meenakshi-temple.png",
    caption: "Meenakshi Amman",
    alt: "Watercolour illustration of the Meenakshi Amman Temple gopurams",
  },
  malli: {
    src: "/images/madurai/madurai-malli.png",
    caption: "Madurai Malli",
    alt: "Fresh Madurai jasmine (malli) flowers",
  },
  jigarthanda: {
    src: "/images/madurai/jigarthanda.png",
    caption: "Jigarthanda",
    alt: "A tall glass of Madurai jigarthanda topped with cream",
  },
  parotta: {
    src: "/images/madurai/parotta.png",
    caption: "Parotta",
    alt: "Parotta with salna served on a banana leaf",
  },
  sungudi: {
    src: "/images/madurai/sungudi-saree.png",
    caption: "Sungudi Podavai",
    alt: "Colourful folded Sungudi sarees",
  },
  kallazhagar: {
    src: "/images/madurai/kallazhagar.png",
    caption: "Kallazhagar",
    alt: "Illustration of Kallazhagar riding the golden horse",
  },
} satisfies Record<string, Photo>;

type PhotoKey = keyof typeof PHOTOS;

interface Hang {
  photo: PhotoKey;
  /** horizontal position of the nail, % of the screen width */
  x: number;
  /** length of the string from the rope to the card (any CSS length) */
  drop: string;
  /** resting tilt of the card in degrees */
  tilt: number;
}

interface Layout {
  /** which breakpoint range shows this layout */
  className: string;
  /** distance from the top of the hero to the rope's nail line (px) */
  ropeTop: number;
  /** card width (any CSS length) */
  cardWidth: string;
  hangs: Hang[];
}

const LAYOUTS: Layout[] = [
  // Phones: four cards in a row above the DevFest lockup
  {
    className: "md:hidden",
    ropeTop: 78,
    cardWidth: "clamp(64px, 19vw, 92px)",
    hangs: [
      { photo: "meenakshi", x: 12, drop: "10px", tilt: -4 },
      { photo: "malli", x: 37, drop: "38px", tilt: 3 },
      { photo: "sungudi", x: 63, drop: "12px", tilt: -3 },
      { photo: "kallazhagar", x: 88, drop: "36px", tilt: 4 },
    ],
  },
  // Tablets & laptops: two cards on each side of the lockup
  {
    className: "hidden md:block 2xl:hidden",
    ropeTop: 100,
    cardWidth: "clamp(92px, 10vw, 150px)",
    hangs: [
      { photo: "meenakshi", x: 7, drop: "5vh", tilt: -3 },
      { photo: "malli", x: 18, drop: "30vh", tilt: 4 },
      { photo: "sungudi", x: 82, drop: "6vh", tilt: -3 },
      { photo: "kallazhagar", x: 93, drop: "30vh", tilt: 4 },
    ],
  },
  // Large screens: all six cards across the full width
  {
    className: "hidden 2xl:block",
    ropeTop: 104,
    cardWidth: "clamp(130px, 9vw, 176px)",
    hangs: [
      { photo: "meenakshi", x: 7, drop: "5vh", tilt: -3 },
      { photo: "malli", x: 17.5, drop: "31vh", tilt: 4 },
      { photo: "jigarthanda", x: 28, drop: "11vh", tilt: -4 },
      { photo: "parotta", x: 72, drop: "18vh", tilt: 3 },
      { photo: "sungudi", x: 82.5, drop: "3vh", tilt: -3 },
      { photo: "kallazhagar", x: 93, drop: "30vh", tilt: 4 },
    ],
  },
];

const ROPE_HEIGHT = 90; // px, height of the svg that draws the garland
const NAIL_Y = 8; // px inside the svg where the nails sit

/** Builds a scalloped garland path through every nail, edge to edge. */
function ropePath(xs: number[]) {
  const points = [0, ...xs, 100];
  let d = `M 0 ${NAIL_Y - 4}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const gap = b - a;
    const sag = Math.min(Math.max(gap * 1.1, 10), 46);
    const y = i === points.length - 1 ? NAIL_Y - 4 : NAIL_Y;
    // quadratic control point at twice the sag puts the lowest point at `sag`
    d += ` Q ${((a + b) / 2) * 10} ${NAIL_Y + sag * 2} ${b * 10} ${y}`;
  }
  return d;
}

const STRING_BG =
  "repeating-linear-gradient(180deg, #7A4A1E 0px, #7A4A1E 4px, #F2A93B 4px, #F2A93B 8px)";

export function HangingGallery() {
  return (
    <div className="absolute inset-0 z-[3] pointer-events-none">
      {LAYOUTS.map((layout, li) => (
        <div key={li} className={`absolute inset-0 ${layout.className}`}>
          {/* Garland rope spanning the full screen width */}
          <svg
            className="absolute left-0 w-full overflow-visible"
            style={{ top: layout.ropeTop - NAIL_Y, height: ROPE_HEIGHT }}
            viewBox={`0 0 1000 ${ROPE_HEIGHT}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d={ropePath(layout.hangs.map((h) => h.x))}
              fill="none"
              stroke="#7A4A1E"
              strokeWidth={4}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              style={{ filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.45))" }}
            />
            <path
              d={ropePath(layout.hangs.map((h) => h.x))}
              fill="none"
              stroke="#F2A93B"
              strokeWidth={4}
              strokeDasharray="5 5"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {layout.hangs.map((hang, hi) => {
            const photo: Photo = PHOTOS[hang.photo];
            return (
              <div
                key={hang.photo}
                className="absolute -translate-x-1/2"
                style={{ left: `${hang.x}%`, top: layout.ropeTop }}
              >
                {/* Nail */}
                <span className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 block w-[14px] h-[14px] rounded-full bg-[#F57C00] border-[3px] border-[#FFD180] shadow-[0_0_8px_rgba(245,124,0,0.8)]" />

                {/* String + card sway together from the nail */}
                <div
                  className="hang-sway flex flex-col items-center"
                  style={{
                    animationDelay: `${-hi * 0.9}s`,
                    animationDuration: `${4.2 + (hi % 3) * 0.7}s`,
                  }}
                >
                  <span
                    className="block w-[2px]"
                    style={{ height: `calc(${hang.drop} / var(--site-zoom))`, background: STRING_BG }}
                  />
                  <figure
                    className="pointer-events-auto m-0 bg-white rounded-[10px] p-[6%] pb-0 shadow-[0_14px_30px_rgba(0,0,0,0.45)] transition-transform duration-300 hover:scale-[1.06]"
                    style={{ width: layout.cardWidth, rotate: `${hang.tilt}deg` }}
                  >
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="block w-full aspect-[4/5] object-cover rounded-[6px] bg-[#F1F3F4] select-none"
                    />
                    <figcaption
                      className="text-center text-[#3C4043] truncate py-[0.35em]"
                      style={{
                        fontFamily: "'Caveat', cursive",
                        fontWeight: 600,
                        fontSize: "clamp(12px, 1.15vw, 20px)",
                      }}
                    >
                      {photo.caption}
                    </figcaption>
                  </figure>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
