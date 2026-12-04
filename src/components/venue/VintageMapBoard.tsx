import React from "react";
import { VENUE } from "@/config/venue";
import { BOARD, TN_IMAGE, TN_ON_BOARD, projectOnBoard, projectOnTamilNadu, r1 } from "./mapProjection";

/* ------------------------------------------------------------------ */
/* Vintage treasure-map board with the 3D Tamil Nadu relief map        */
/*                                                                     */
/* The parchment (torn edges, stains, compasses, rhumb lines) is a     */
/* pre-rendered transparent image: live SVG filters were far too       */
/* expensive to repaint while the camera zooms in.                     */
/* ------------------------------------------------------------------ */

const W = BOARD.width;
const H = BOARD.height;

/**
 * parchment.webp is the board rendered at 1150×552 px with 40 px of padding
 * on every side for its drop shadow. These insets line it up with the board.
 */
const PARCHMENT_BOX = {
  left: (-40 / 1150) * 100,
  top: (-40 / 552) * 100,
  width: (1230 / 1150) * 100,
  height: (632 / 552) * 100,
};

export const VENUE_ON_BOARD = projectOnBoard(VENUE.coordinates.lat, VENUE.coordinates.lng);
const VENUE_ON_TN = projectOnTamilNadu(VENUE.coordinates.lat, VENUE.coordinates.lng);

/** Dotted "treasure route" ending at the venue (follows the venue config). */
const ROUTE = (() => {
  const ex = (VENUE_ON_BOARD.x / 100) * W;
  const ey = (VENUE_ON_BOARD.y / 100) * H;
  return `M 470 300 C 540 420, 640 250, ${r1(ex - 70)} ${r1(ey + 40)} S ${r1(ex - 8)} ${r1(ey + 6)}, ${r1(ex)} ${r1(ey)}`;
})();

export function VintageMapBoard({
  parchmentRef,
}: {
  parchmentRef?: React.Ref<HTMLDivElement>;
}) {
  return (
    <>
      {/* Parchment + route (fades out first while zooming) */}
      <div ref={parchmentRef} className="absolute inset-0">
        <img
          src="/images/venue/parchment.webp"
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute max-w-none select-none"
          style={{
            left: `${PARCHMENT_BOX.left}%`,
            top: `${PARCHMENT_BOX.top}%`,
            width: `${PARCHMENT_BOX.width}%`,
            height: `${PARCHMENT_BOX.height}%`,
          }}
        />
        <svg className="absolute inset-0 w-full h-full" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          <path
            d={ROUTE}
            fill="none"
            stroke="#8B2E16"
            strokeWidth={2}
            strokeDasharray="2 6"
            strokeLinecap="round"
            opacity={0.75}
          />
        </svg>
      </div>

      {/* 3D Tamil Nadu relief map (real state boundary, shadow baked in) */}
      <div
        className="absolute"
        style={{
          left: `${TN_ON_BOARD.left}%`,
          top: `${TN_ON_BOARD.top}%`,
          width: `${TN_ON_BOARD.width}%`,
          height: `${TN_ON_BOARD.height}%`,
        }}
      >
        <img
          src={TN_IMAGE.src}
          alt="3D relief map of Tamil Nadu"
          draggable={false}
          className="absolute inset-0 w-full h-full select-none"
        />
        {/* Venue marker on the state map */}
        <span
          className="venue-tn-marker absolute -translate-x-1/2 -translate-y-1/2 block"
          style={{ left: `${VENUE_ON_TN.x}%`, top: `${VENUE_ON_TN.y}%` }}
        >
          <span className="absolute -inset-2 rounded-full bg-[#EA4335]/40 animate-ping" />
          <span className="relative block w-[7px] h-[7px] sm:w-[9px] sm:h-[9px] rounded-full bg-[#EA4335] ring-2 ring-white shadow" />
        </span>

        {/* Soft clouds drifting over the state */}
        <span className="venue-cloud" style={{ left: "62%", top: "8%", width: "34%" }} />
        <span className="venue-cloud" style={{ left: "-6%", top: "30%", width: "30%", animationDelay: "-6s" }} />
        <span className="venue-cloud" style={{ left: "70%", top: "52%", width: "26%", animationDelay: "-11s" }} />
      </div>
    </>
  );
}
