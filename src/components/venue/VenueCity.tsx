import React from "react";
import { MapPin } from "lucide-react";
import { VENUE } from "@/config/venue";
import { seeded } from "./mapProjection";

/* ------------------------------------------------------------------ */
/* CSS-3D city around the venue. Buildings rise with the `--grow`      */
/* custom property (0 → 1) that the scroll timeline animates.          */
/* ------------------------------------------------------------------ */

export const PLANE = 2000; // ground plane size (px)
const C = PLANE / 2; // plane centre = venue position
const BLOCK = 150;
const ROAD = 16;
const SPAN = 3; // blocks from -SPAN..SPAN around the venue
/** Offset of the road inside each background tile so roads line up with the blocks. */
const ROAD_OFF = ((C + BLOCK / 2) % BLOCK) - ROAD / 2;

interface Building {
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  delay: number;
  wall: string;
  roof: string;
}

const WALLS = ["#ECEFF1", "#E3E6EA", "#D9DDE2", "#F1EBE2", "#E4DCCF", "#DCE6F2", "#E8E3F0"];

const PARKS = new Set(["-2,1", "2,-1", "1,2", "-3,-1"]);
const RIVER_ROW = -3;

const CITY = (() => {
  const rand = seeded(2026);
  const buildings: Building[] = [];
  const parks: { x: number; y: number; s: number }[] = [];
  const inner = BLOCK - ROAD;
  for (let j = -SPAN; j <= SPAN; j++) {
    for (let i = -SPAN; i <= SPAN; i++) {
      const bx = C + i * BLOCK - inner / 2;
      const by = C + j * BLOCK - inner / 2;
      if (i === 0 && j === 0) continue; // venue block
      if (j === RIVER_ROW) continue; // river runs here
      if (PARKS.has(`${i},${j}`)) {
        parks.push({ x: bx, y: by, s: inner });
        continue;
      }
      const dist = Math.hypot(i, j);
      const near = dist < 1.5;
      const layout = rand();
      const cells: [number, number, number, number][] =
        layout < 0.3
          ? [[0, 0, 1, 1]]
          : layout < 0.65
            ? [[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]]
            : [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]];
      for (const [cx, cy, cw, ch] of cells) {
        if (cells.length === 4 && rand() < 0.2) continue;
        const pad = 8 + rand() * 6;
        const w = Math.round(inner * cw - pad * 2);
        const d = Math.round(inner * ch - pad * 2);
        const tall = rand();
        const h = Math.round(near ? 18 + tall * 50 : 16 + tall * tall * 120);
        const wall = WALLS[Math.floor(rand() * WALLS.length)];
        buildings.push({
          x: Math.round(bx + inner * cx + pad),
          y: Math.round(by + inner * cy + pad),
          w,
          d,
          h,
          delay: Math.round((0.05 + (dist / (SPAN * 1.5)) * 0.45 + rand() * 0.12) * 100) / 100,
          wall,
          roof: "#F8F9FA",
        });
      }
    }
  }
  return { buildings, parks };
})();

/** Number of floors-and-windows pattern for side faces. */
const WINDOWS =
  "repeating-linear-gradient(0deg, rgba(60,64,67,0.10) 0 3px, transparent 3px 11px), repeating-linear-gradient(90deg, rgba(255,255,255,0.35) 0 6px, transparent 6px 12px)";

function Box({
  x,
  y,
  w,
  d,
  h,
  wall,
  roof,
  glass = false,
}: Building & { glass?: boolean }) {
  const side = glass
    ? "linear-gradient(180deg, #8AB4F8 0%, #4285F4 55%, #1A5FC8 100%)"
    : wall;
  const sideImg = glass
    ? "repeating-linear-gradient(90deg, rgba(255,255,255,0.28) 0 2px, transparent 2px 14px), repeating-linear-gradient(0deg, rgba(255,255,255,0.18) 0 2px, transparent 2px 16px)"
    : WINDOWS;
  return (
    <div
      className="absolute"
      style={{ left: x, top: y, width: w, height: d, transformStyle: "preserve-3d" }}
    >
      {/* ground shadow: flat offset shape, no blur (blur is costly in 3D) */}
      <div
        className="absolute inset-0"
        style={{
          left: Math.round(h * 0.22),
          top: Math.round(h * 0.3),
          background: "rgba(60,64,67,0.13)",
          borderRadius: 4,
        }}
      />
      <div
        className="absolute inset-0"
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* south face (towards camera) */}
        <div
          className="absolute left-0"
          style={{
            top: d,
            width: w,
            height: h,
            transformOrigin: "top",
            transform: "rotateX(90deg)",
            background: side,
            backgroundImage: glass ? `${sideImg}, ${side}` : sideImg,
            backgroundColor: glass ? undefined : wall,
          }}
        />
        {/* east face (the side the camera sees) */}
        {[w].map((left) => (
          <div
            key={left}
            className="absolute top-0"
            style={{
              left,
              width: h,
              height: d,
              transformOrigin: "left",
              transform: "rotateY(-90deg)",
              background: side,
              backgroundImage: glass ? `${sideImg}, ${side}` : sideImg,
              backgroundColor: glass ? undefined : wall,
              boxShadow: "inset 0 0 0 999px rgba(32,33,36,0.14)",
            }}
          />
        ))}
        {/* roof */}
        <div
          className="absolute inset-0"
          style={{
            transform: `translateZ(${h}px)`,
            background: roof,
            boxShadow: "inset 0 0 0 2px rgba(0,0,0,0.05)",
          }}
        />
      </div>
    </div>
  );
}

/** Buildings split into three growth waves by distance from the venue. */
const GROWTH_WAVES: Building[][] = [
  CITY.buildings.filter((b) => b.delay < 0.28),
  CITY.buildings.filter((b) => b.delay >= 0.28 && b.delay < 0.42),
  CITY.buildings.filter((b) => b.delay >= 0.42),
];

const VENUE_BOX = { w: 124, d: 108, h: 165 };

/** Final camera yaw / tilt of the ground plane (deg). Billboards (pin, label) counter-rotate by these to face the viewer. */
export const CITY_YAW = 0; // square to the viewer at the end of the zoom
export const CITY_TILT = 50; // lower = more head-on view of the venue building

export function VenueLabel() {
  return (
    <div className="rounded-2xl bg-white border border-[#E8EAED] shadow-[0_20px_48px_rgba(32,33,36,0.28)] p-4 sm:p-5 text-left font-sans">
      <div className="flex items-center gap-2">
        <span className="flex items-center justify-center w-9 h-9 shrink-0 rounded-full bg-[#EA4335]/10">
          <MapPin className="w-4 h-4 text-[#EA4335]" />
        </span>
        <div className="min-w-0">
          <p className="text-[16px] sm:text-[17px] font-semibold text-[#202124] leading-tight">{VENUE.name}</p>
          <p className="mt-0.5 text-[13px] text-[#5F6368] leading-tight">{VENUE.address}</p>
        </div>
      </div>
      <p className="mt-3 text-[14px] text-[#3C4043] leading-snug">{VENUE.description}</p>
      <div className="mt-2.5 flex items-center gap-2 text-[13px] font-semibold text-[#1A73E8]">
        <span>{VENUE.event.dateLabel}</span>
        <span className="text-[#DADCE0]">•</span>
        <span>{VENUE.event.timeLabel}</span>
      </div>
      {VENUE.isPlaceholder && (
        <span className="mt-3 inline-block rounded-full bg-[#FEF7E0] text-[#B06000] text-[12px] font-semibold px-2.5 py-1">
          Placeholder venue · details coming soon
        </span>
      )}
    </div>
  );
}

export function VenueCity({
  planeRef,
  pinRef,
}: {
  planeRef: React.Ref<HTMLDivElement>;
  pinRef: React.Ref<HTMLDivElement>;
}) {
  const vx = C - VENUE_BOX.w / 2;
  const vy = C - VENUE_BOX.d / 2;
  const road = (k: number) => C + (k + 0.5) * BLOCK;

  return (
    <div
      ref={planeRef}
      className="absolute"
      style={
        {
          left: "50%",
          top: "50%",
          width: PLANE,
          height: PLANE,
          marginLeft: -C,
          marginTop: -C,
          transformStyle: "preserve-3d",
          backgroundColor: "#E8EAED",
          backgroundImage: `linear-gradient(90deg, transparent ${ROAD_OFF}px, #FFFFFF ${ROAD_OFF}px ${ROAD_OFF + ROAD}px, transparent ${ROAD_OFF + ROAD}px), linear-gradient(180deg, transparent ${ROAD_OFF}px, #FFFFFF ${ROAD_OFF}px ${ROAD_OFF + ROAD}px, transparent ${ROAD_OFF + ROAD}px)`,
          backgroundSize: `${BLOCK}px ${BLOCK}px`,
        } as React.CSSProperties
      }
    >
      {/* main avenues */}
      <div className="absolute" style={{ left: 0, width: PLANE, top: road(0) - 12, height: 24, background: "#FDE7A9", boxShadow: "0 0 0 2px #F6D27A" }} />
      <div className="absolute" style={{ top: 0, height: PLANE, left: road(-1) - 12, width: 24, background: "#FDE7A9", boxShadow: "0 0 0 2px #F6D27A" }} />

      {/* river (Vaigai) across the far side */}
      <div
        className="absolute"
        style={{
          left: -200,
          width: PLANE + 400,
          top: C + RIVER_ROW * BLOCK - 58,
          height: 116,
          background: "linear-gradient(180deg, #D8CBA6 0 18%, #7FB0DA 18% 82%, #D8CBA6 82% 100%)",
          transform: "rotate(-4deg)",
        }}
      />

      {/* parks with trees */}
      {CITY.parks.map((p, i) => (
        <div
          key={i}
          className="absolute rounded-[14px]"
          style={{
            left: p.x,
            top: p.y,
            width: p.s,
            height: p.s,
            background: "#A8D58A",
            backgroundImage:
              "radial-gradient(circle at 25% 30%, #4E9A3A 0 9px, transparent 10px), radial-gradient(circle at 70% 25%, #5BA845 0 11px, transparent 12px), radial-gradient(circle at 55% 65%, #4E9A3A 0 12px, transparent 13px), radial-gradient(circle at 20% 75%, #5BA845 0 8px, transparent 9px), radial-gradient(circle at 82% 78%, #4E9A3A 0 9px, transparent 10px)",
          }}
        />
      ))}

      {/* venue plaza + pulsing halo */}
      <div
        className="absolute rounded-[18px]"
        style={{ left: C - 68, top: C - 68, width: 136, height: 136, background: "#F1F3F4", boxShadow: "inset 0 0 0 2px #DADCE0" }}
      />
      <div
        className="absolute rounded-full venue-halo"
        style={{ left: C - 95, top: C - 95, width: 190, height: 190 }}
      />

      {/* Buildings rise in three waves (outward from the venue). Each wave is one
          element the timeline scales in Z, which is much cheaper than animating
          every building separately. */}
      {GROWTH_WAVES.map((wave, k) => (
        <div
          key={k}
          data-grow-wave={k}
          className="absolute inset-0"
          style={{ transformStyle: "preserve-3d", transform: "scale3d(1, 1, 0.01)" }}
        >
          {wave.map((b, i) => (
            <Box key={i} {...b} />
          ))}
          {k === 0 && (
            <Box x={vx} y={vy} w={VENUE_BOX.w} d={VENUE_BOX.d} h={VENUE_BOX.h} delay={0} wall="#4285F4" roof="#FFFFFF" glass />
          )}
        </div>
      ))}
      {/* roof branding: four Google colours on the venue roof */}
      <div
        className="absolute"
        style={{
          left: vx,
          top: vy,
          width: VENUE_BOX.w,
          height: VENUE_BOX.d,
          transform: `translateZ(${VENUE_BOX.h + 1}px)`,
          transformStyle: "preserve-3d",
        }}
      >
        <div
          data-venue-roof
          className="absolute inset-0"
          style={{
            opacity: 0,
            background:
              "linear-gradient(90deg, #4285F4 0 25%, #EA4335 25% 50%, #FBBC04 50% 75%, #34A853 75% 100%) top / 100% 7px no-repeat, linear-gradient(90deg, #4285F4 0 25%, #EA4335 25% 50%, #FBBC04 50% 75%, #34A853 75% 100%) bottom / 100% 7px no-repeat, #FFFFFF",
            boxShadow: "inset 0 0 0 2px rgba(66,133,244,0.35)",
          }}
        >
          <span className="absolute inset-0 flex items-center justify-center font-bold text-[19px] tracking-tight text-[#202124]">
            <span className="text-[#FBBC04]">{"{"}</span>&nbsp;DevFest&nbsp;<span className="text-[#FBBC04]">{"}"}</span>
          </span>
        </div>
      </div>

      {/* Location pin standing on the roof (billboard: always upright) */}
      <div
        className="absolute"
        style={{
          left: C - 40,
          top: C - 140,
          width: 80,
          height: 140,
          transformOrigin: "50% 100%",
          transform: `translateZ(${VENUE_BOX.h}px) rotateZ(${-CITY_YAW}deg) rotateX(${-CITY_TILT}deg)`,
          transformStyle: "preserve-3d",
        }}
      >
        <div ref={pinRef} data-venue-pin className="absolute inset-0 flex flex-col items-center justify-end" style={{ opacity: 0 }}>
          <div className="relative venue-pin-glow">
            <svg width="68" height="92" viewBox="0 0 52 70" aria-hidden="true">
              <path
                d="M26 2C13 2 3 12 3 25c0 17 23 41 23 41s23-24 23-41C49 12 39 2 26 2z"
                fill="#EA4335"
                stroke="#B31412"
                strokeWidth="2"
              />
              <circle cx="26" cy="25" r="8.5" fill="#B31412" />
            </svg>
          </div>
          <span className="block w-3 h-1.5 rounded-full bg-black/25 mt-0.5" />
        </div>
      </div>

    </div>
  );
}
