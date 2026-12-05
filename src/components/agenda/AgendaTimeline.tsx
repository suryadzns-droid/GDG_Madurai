"use client";

import React, { useEffect, useState } from "react";
import { Coffee, Users, UtensilsCrossed } from "lucide-react";
import { AGENDA, KIND_BADGE, TOPICS, type Session } from "@/config/agenda";
import { VENUE } from "@/config/venue";

/* ------------------------------------------------------------------ */
/* "Hour by hour" timeline: time / session rows.                       */
/* ------------------------------------------------------------------ */

const EVENT_DAY = VENUE.event.startISO.slice(0, 10); // "2026-12-19"
const toMs = (hhmm: string) => new Date(`${EVENT_DAY}T${hhmm}:00+05:30`).getTime();

function BreakIcon({ title }: { title: string }) {
  const cls = "w-[18px] h-[18px] text-[#80868B] shrink-0";
  if (/lunch/i.test(title)) return <UtensilsCrossed className={cls} strokeWidth={1.8} />;
  if (/registration/i.test(title)) return <Users className={cls} strokeWidth={1.8} />;
  return <Coffee className={cls} strokeWidth={1.8} />;
}

function SessionCard({ s, live }: { s: Session; live: boolean }) {
  if (s.kind === "break") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-dashed border-[#DADCE0] bg-white/60 px-4 sm:px-5 py-3.5">
        <BreakIcon title={s.title} />
        <span className="text-[15px] sm:text-[16px] font-medium text-[#5F6368]">{s.title}</span>
        {live && <LiveBadge />}
      </div>
    );
  }

  const badge = KIND_BADGE[s.kind];
  const accent = TOPICS.find((t) => t.id === s.topics[0])?.color ?? "#DADCE0";
  return (
    <div
      className={`relative rounded-2xl border bg-white px-4 sm:px-5 py-4 transition-shadow hover:shadow-[0_8px_24px_rgba(32,33,36,0.08)] ${
        live ? "border-[#4285F4] shadow-[0_0_0_3px_rgba(66,133,244,0.15)]" : "border-[#E8EAED]"
      }`}
    >
      {/* track colour bar */}
      <span className="absolute left-0 top-4 bottom-4 w-[3px] rounded-r-full" style={{ backgroundColor: accent }} />
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-[16px] sm:text-[17px] font-semibold text-[#202124] leading-snug">{s.title}</h3>
        {badge && (
          <span className="inline-flex items-center rounded-full bg-[#F1F3F4] px-2.5 py-0.5 text-[12px] font-medium text-[#3C4043]">
            {badge}
          </span>
        )}
        {live && <LiveBadge />}
      </div>
    </div>
  );
}

function LiveBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCE8E6] px-2.5 py-0.5 text-[12px] font-semibold text-[#C5221F]">
      <span className="relative flex w-2 h-2">
        <span className="absolute inset-0 rounded-full bg-[#EA4335] animate-ping" />
        <span className="relative w-2 h-2 rounded-full bg-[#EA4335]" />
      </span>
      Happening now
    </span>
  );
}

export function AgendaTimeline() {
  // current time is only known on the client (null on the server → no hydration mismatch)
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 30_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  return (
    <div>
      {/* Timeline */}
      <ol className="space-y-3">
        {AGENDA.map((s) => {
          const live = now !== null && now >= toMs(s.start) && now < toMs(s.end);
          return (
            <li key={s.start} className="grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-1.5 sm:gap-5 items-center">
              <time
                dateTime={`${EVENT_DAY}T${s.start}+05:30`}
                className="text-[13px] sm:text-[14px] font-semibold text-[#202124] tabular-nums"
              >
                {s.label}
              </time>
              <SessionCard s={s} live={live} />
            </li>
          );
        })}
      </ol>

    </div>
  );
}
