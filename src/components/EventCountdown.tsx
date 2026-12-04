"use client";

import React, { useEffect, useState } from "react";
import { VENUE } from "@/config/venue";

// Event start / end come from the shared config (src/config/venue.ts)
export const EVENT_START = new Date(VENUE.event.startISO).getTime();
export const EVENT_END = new Date(VENUE.event.endISO).getTime();

const UNITS = [
  { label: "Days", color: "#4285F4" },
  { label: "Hours", color: "#EA4335" },
  { label: "Minutes", color: "#FBBC04" },
  { label: "Seconds", color: "#34A853" },
];

function split(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
}

export function EventCountdown() {
  // null until mounted, so server and client render the same markup
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  const values = now === null ? null : split(EVENT_START - now);

  let label = "Event starts in";
  if (now !== null && now >= EVENT_START) {
    label = now < EVENT_END ? "Happening now" : "This event has ended";
  }

  return (
    <div className="flex flex-col items-center" role="timer" aria-live="off">
      <span className="text-[11px] sm:text-[12px] font-bold tracking-[0.14em] uppercase text-white/75 mb-3">
        {label}
      </span>
      <div className="flex items-stretch gap-2.5 sm:gap-3.5">
        {UNITS.map((unit, i) => (
          <div
            key={unit.label}
            className="relative w-[68px] sm:w-[84px] md:w-[92px] rounded-2xl bg-black/35 backdrop-blur-md border border-white/15 py-3 sm:py-3.5 flex flex-col items-center overflow-hidden"
          >
            <span
              className="absolute top-0 left-3 right-3 h-[3px] rounded-b-full"
              style={{ backgroundColor: unit.color }}
            />
            <span className="text-[26px] sm:text-[32px] md:text-[36px] font-semibold text-white leading-none tabular-nums">
              {values ? String(values[i]).padStart(2, "0") : "--"}
            </span>
            <span className="mt-1.5 text-[10px] sm:text-[11px] font-medium tracking-[0.08em] uppercase text-white/65">
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
