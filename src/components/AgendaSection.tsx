"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  CalendarPlus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Lightbulb,
  MapPin,
  Mic,
  Sparkles,
  Telescope,
  Users,
} from "lucide-react";
import Link from "next/link";
import { VENUE } from "@/config/venue";
import { downloadIcs, googleCalendarUrl, outlookCalendarUrl } from "@/lib/eventCalendar";
import { TitleDashes } from "./TitleDashes";
import { siteZoom } from "@/lib/siteZoom";

/* ------------------------------------------------------------------ */
/* Agenda: "Save the date" heading, what to expect, add-to-calendar    */
/* and a planner calendar with the event day marked.                   */
/* ------------------------------------------------------------------ */

const GOOGLE = ["#4285F4", "#EA4335", "#FBBC04", "#34A853"];

const EXPECT = [
  { icon: Sparkles, text: "Explore AI, Generative AI & Google Cloud", bg: "#DDF5E6", fg: "#137333", tilt: -2.2 },
  { icon: Telescope, text: "Discover emerging technologies and developer tools", bg: "#FEF3C2", fg: "#9A5B00", tilt: 1.6 },
  { icon: Mic, text: "Learn from industry experts and community speakers", bg: "#FCE4EC", fg: "#C2185B", tilt: -1.2 },
  { icon: Users, text: "Connect with developers, students, founders & tech enthusiasts", bg: "#E4E7FD", fg: "#3949AB", tilt: 2 },
  { icon: Lightbulb, text: "Share ideas, build connections, and get inspired!", bg: "#D6F5EC", fg: "#00796B", tilt: -1.6 },
];

const EVENT_DATE = (() => {
  // Calendar date of the event in IST (the ISO string already carries +05:30)
  const [y, m, d] = VENUE.event.startISO.slice(0, 10).split("-").map(Number);
  return { y, m: m - 1, d };
})();

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/* ---------------------------- Add to calendar ---------------------------- */

export function AddToCalendar() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const item =
    "flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[14px] text-[#202124] rounded-xl hover:bg-[#F1F3F4] transition-colors";

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 h-[48px] px-6 rounded-full bg-white border border-[#DADCE0] text-[15px] font-medium text-[#202124] hover:bg-[#F8F9FA] hover:shadow-sm transition-all"
      >
        <CalendarPlus className="w-[18px] h-[18px]" />
        Add to calendar
        <ChevronDown className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute z-30 left-0 mt-2 w-[230px] rounded-2xl bg-white border border-[#E8EAED] shadow-[0_16px_40px_rgba(32,33,36,0.16)] p-1.5"
        >
          <a role="menuitem" href={googleCalendarUrl()} target="_blank" rel="noopener noreferrer" className={item} onClick={() => setOpen(false)}>
            <span className="w-2.5 h-2.5 rounded-full bg-[#4285F4]" /> Google Calendar
          </a>
          <a role="menuitem" href={outlookCalendarUrl()} target="_blank" rel="noopener noreferrer" className={item} onClick={() => setOpen(false)}>
            <span className="w-2.5 h-2.5 rounded-full bg-[#0F6CBD]" /> Outlook.com
          </a>
          <button
            role="menuitem"
            type="button"
            className={item}
            onClick={() => {
              downloadIcs();
              setOpen(false);
            }}
          >
            <Download className="w-4 h-4 text-[#5F6368]" /> Apple / other (.ics)
          </button>
        </div>
      )}
    </div>
  );
}

/* -------------------------------- Planner -------------------------------- */

const chip =
  "inline-flex items-center h-8 px-3 rounded-full bg-white border border-[#DADCE0] text-[13px] font-medium text-[#1A73E8] hover:bg-[#E8F0FE] transition-colors";

function Planner() {
  const [view, setView] = useState({ y: EVENT_DATE.y, m: EVENT_DATE.m });
  const [showInfo, setShowInfo] = useState(false);
  // "today" is only known on the client; null on the server keeps markup identical
  const [today, setToday] = useState<{ y: number; m: number; d: number } | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      const n = new Date();
      setToday({ y: n.getFullYear(), m: n.getMonth(), d: n.getDate() });
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const cells = useMemo(() => {
    const first = new Date(view.y, view.m, 1);
    const lead = (first.getDay() + 6) % 7; // Monday-first
    const daysIn = new Date(view.y, view.m + 1, 0).getDate();
    const prevDays = new Date(view.y, view.m, 0).getDate();
    const total = Math.ceil((lead + daysIn) / 7) * 7;
    return Array.from({ length: total }, (_, i) => {
      const n = i - lead + 1;
      if (n < 1) return { d: prevDays + n, inMonth: false };
      if (n > daysIn) return { d: n - daysIn, inMonth: false };
      return { d: n, inMonth: true };
    });
  }, [view]);

  const shift = (delta: number) =>
    setView((v) => {
      const m = v.m + delta;
      return { y: v.y + Math.floor(m / 12), m: ((m % 12) + 12) % 12 };
    });

  const isEventMonth = view.y === EVENT_DATE.y && view.m === EVENT_DATE.m;

  return (
    <div className="w-full max-w-[460px] rounded-[28px] bg-white shadow-[0_24px_60px_rgba(32,33,36,0.10),0_4px_14px_rgba(32,33,36,0.05)] border border-[#F1F3F4] p-5 sm:p-7">
      <div className="flex items-center justify-between">
        <h3 className="text-[18px] sm:text-[20px] font-semibold text-[#202124]">Planner</h3>
        {!isEventMonth && (
          <button
            type="button"
            onClick={() => setView({ y: EVENT_DATE.y, m: EVENT_DATE.m })}
            className="text-[13px] font-medium text-[#1A73E8] hover:underline"
          >
            Jump to DevFest
          </button>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => shift(-1)}
          className="w-10 h-10 rounded-xl border border-[#E8EAED] flex items-center justify-center text-[#3C4043] hover:bg-[#F8F9FA] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="text-center" aria-live="polite">
          <p className="text-[17px] sm:text-[18px] font-semibold text-[#202124] leading-tight">{MONTHS[view.m]}</p>
          <p className="text-[13px] text-[#80868B]">{view.y}</p>
        </div>
        <button
          type="button"
          aria-label="Next month"
          onClick={() => shift(1)}
          className="w-10 h-10 rounded-xl border border-[#E8EAED] flex items-center justify-center text-[#3C4043] hover:bg-[#F8F9FA] transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-5 grid grid-cols-7 text-center">
        {WEEKDAYS.map((w) => (
          <span key={w} className="text-[12px] sm:text-[13px] font-medium text-[#9AA0A6] pb-3">
            {w}
          </span>
        ))}
        {cells.map((c, i) => {
          const isEvent = isEventMonth && c.inMonth && c.d === EVENT_DATE.d;
          const isToday =
            !!today && c.inMonth && today.y === view.y && today.m === view.m && today.d === c.d;
          return (
            <div key={i} className="h-[52px] sm:h-[58px] flex flex-col items-center justify-start pt-1">
              {isEvent ? (
                <button
                  type="button"
                  onClick={() => setShowInfo((v) => !v)}
                  aria-expanded={showInfo}
                  aria-label={`${VENUE.event.title}, ${VENUE.event.longDateLabel}. Show time and venue`}
                  className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#4285F4] text-white text-[15px] font-semibold shadow-[0_6px_16px_rgba(66,133,244,0.45)] hover:scale-105 transition-transform"
                >
                  <span className="absolute inset-0 rounded-full bg-[#4285F4]/40 animate-ping [animation-duration:2.2s]" />
                  <span className="relative">{c.d}</span>
                </button>
              ) : (
                <span
                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-[15px] ${
                    c.inMonth ? "text-[#3C4043]" : "text-[#DADCE0]"
                  } ${isToday ? "ring-1 ring-[#DADCE0] font-semibold text-[#202124]" : ""}`}
                >
                  {c.d}
                </span>
              )}
              {isEvent && (
                <span className="mt-1 flex gap-[3px]" aria-hidden="true">
                  {GOOGLE.map((g) => (
                    <span key={g} className="w-[5px] h-[5px] rounded-full" style={{ backgroundColor: g }} />
                  ))}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Event details revealed by tapping the highlighted date */}
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ${
          showInfo && isEventMonth ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="mt-3 rounded-2xl bg-[#F8F9FA] border border-[#E8EAED] p-4">
            <p className="text-[15px] font-semibold text-[#202124]">{VENUE.event.title}</p>
            <div className="mt-2 space-y-1.5 text-[14px] text-[#3C4043]">
              <p className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#FBBC04]" />
                {VENUE.event.longDateLabel} · {VENUE.event.timeLabel}
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#EA4335]" />
                {VENUE.cityLabel}
                {VENUE.isPlaceholder && <span className="text-[12px] text-[#B06000]">(venue TBA)</span>}
              </p>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#5F6368]">
                <CalendarPlus className="w-4 h-4" /> Add to:
              </span>
              <a href={googleCalendarUrl()} target="_blank" rel="noopener noreferrer" className={chip}>
                Google
              </a>
              <a href={outlookCalendarUrl()} target="_blank" rel="noopener noreferrer" className={chip}>
                Outlook
              </a>
              <button type="button" onClick={downloadIcs} className={chip}>
                Apple / .ics
              </button>
            </div>
          </div>
        </div>
      </div>

      {!showInfo && isEventMonth && (
        <p className="mt-2 text-center text-[12.5px] text-[#80868B]">
          Tap the highlighted date for time and venue
        </p>
      )}
    </div>
  );
}

/* --------------------------- What can you expect -------------------------- */

/** Splits text into words that each fly out of the venue building (see useEmergeFromVenue). */
function Words({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <React.Fragment key={i}>
          <span data-emerge className="inline-block">
            {w}
          </span>
          {i < words.length - 1 ? " " : ""}
        </React.Fragment>
      ))}
    </>
  );
}

function ExpectCard() {
  return (
    <div
      data-emerge-fade
      className="rounded-[28px] bg-white border border-[#F1F3F4] shadow-[0_20px_50px_rgba(32,33,36,0.08)] p-5 sm:p-7"
    >
      <p className="text-[18px] sm:text-[20px] text-[#202124]" style={{ fontFamily: "'Caveat', cursive", fontWeight: 600 }}>
        <Words text="What you’ll explore" />
      </p>
      <h3 className="mt-0.5 text-[22px] sm:text-[26px] font-semibold text-[#202124] tracking-tight">
        <Words text="What can you expect?" />
      </h3>
      <ul className="mt-5 space-y-4">
        {EXPECT.map(({ icon: Icon, text, bg, fg, tilt }) => (
          <li
            key={text}
            data-emerge-fade
            className="group flex items-center gap-3.5 rounded-[26px] px-5 py-3.5 sm:py-4 transition-[rotate,scale] duration-300 ease-out hover:!rotate-0 hover:scale-[1.02]"
            style={{ backgroundColor: bg, color: fg, rotate: `${tilt}deg` }}
          >
            <span data-emerge className="shrink-0">
              <Icon className="w-6 h-6" strokeWidth={1.8} />
            </span>
            <span className="text-[15px] sm:text-[16px] font-medium leading-snug">
              <Words text={text} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* --------------------------------- Section -------------------------------- */

/**
 * The Agenda overlaps the venue scene by one screen (see VenueSection). During
 * that screen of scrolling the section is held in place and its pieces (each
 * word, the pills' icons, the buttons and the Planner table) fly out of the
 * venue building one after another and lock into their own positions. Pill and
 * card backgrounds fade in where they belong, and the section background fills
 * in last. Scrolling back up sends everything back into the building.
 */
function useEmergeFromVenue(
  outerRef: React.RefObject<HTMLElement | null>,
  innerRef: React.RefObject<HTMLDivElement | null>
) {
  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    type Piece = { el: HTMLElement; x: number; y: number; start: number };
    let pieces: Piece[] = [];
    let fades: HTMLElement[] = [];
    let bgs: HTMLElement[] = [];
    let frame = 0;
    let state: "before" | "during" | "after" | "" = "";

    const SPREAD = 0.62; // pieces start across the first 62% of the screen of scroll
    const FLIGHT = 0.36; // each piece takes 36% of it to fly home
    const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

    const all = () => [...pieces.map((p) => p.el), ...fades, ...bgs];
    const reset = () =>
      all().forEach((el) => {
        el.style.transform = "";
        el.style.opacity = "";
      });

    // Home positions of every piece, relative to the section (page px)
    const measure = () => {
      const els = Array.from(inner.querySelectorAll<HTMLElement>("[data-emerge]"));
      fades = Array.from(inner.querySelectorAll<HTMLElement>("[data-emerge-fade]"));
      bgs = Array.from(inner.querySelectorAll<HTMLElement>("[data-emerge-bg]"));
      els.forEach((el) => (el.style.transform = ""));
      const z = siteZoom();
      const ir = inner.getBoundingClientRect();
      const n = els.length;
      pieces = els.map((el, i) => {
        const r = el.getBoundingClientRect();
        return {
          el,
          x: (r.left - ir.left + r.width / 2) / z,
          y: (r.top - ir.top + r.height / 2) / z,
          start: n > 1 ? (SPREAD * i) / (n - 1) : 0,
        };
      });
    };

    const apply = () => {
      frame = 0;
      const vh = window.innerHeight;
      const top = outer.getBoundingClientRect().top; // where the section naturally is (screen px)

      if (top >= vh) {
        // not reached yet: everything is still inside the building
        if (state !== "before") {
          inner.style.transform = "";
          if (!pieces.length) measure();
          all().forEach((el) => (el.style.opacity = "0"));
          state = "before";
        }
        return;
      }
      if (top <= 0) {
        // arrived: normal page
        if (state !== "after") {
          inner.style.transform = "";
          reset();
          state = "after";
        }
        return;
      }

      const z = siteZoom();
      // hold the section on screen while its pieces arrive
      inner.style.transform = `translateY(${-top / z}px)`;
      if (state !== "during") {
        measure();
        state = "during";
      }

      const p = 1 - top / vh; // 0 → 1 across the overlap screen
      const ir = inner.getBoundingClientRect();
      const pin = document.querySelector("[data-venue-pin]")?.getBoundingClientRect();
      // the building: just under the pin on the venue roof (fallback: screen centre)
      const ox = pin && pin.width ? (pin.left + pin.width / 2 - ir.left) / z : inner.clientWidth / 2;
      const oy = pin && pin.height ? (pin.top + pin.height * 0.95 - ir.top) / z : (vh * 0.55 - ir.top) / z;

      for (const piece of pieces) {
        const t = clamp01((p - piece.start) / FLIGHT);
        if (t <= 0) {
          piece.el.style.opacity = "0";
          continue;
        }
        const e = easeOut(t);
        const dx = (ox - piece.x) * (1 - e);
        const dy = (oy - piece.y) * (1 - e);
        piece.el.style.opacity = String(Math.min(1, t * 4));
        piece.el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${(0.2 + 0.8 * e).toFixed(3)})`;
      }
      const fadeIn = String(clamp01((p - 0.15) / 0.45));
      fades.forEach((el) => (el.style.opacity = fadeIn));
      const bgIn = String(clamp01((p - 0.72) / 0.28));
      bgs.forEach((el) => (el.style.opacity = bgIn));
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onResize = () => {
      state = ""; // re-measure home positions
      onScroll();
    };
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      inner.style.transform = "";
      reset();
    };
  }, [outerRef, innerRef]);
}

export function AgendaSection() {
  const outerRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  useEmergeFromVenue(outerRef, innerRef);

  return (
    <section
      ref={outerRef}
      id="agenda"
      // Pulled up by one screen so it emerges over the pinned venue scene (see VenueSection)
      className="relative z-10 -mt-[calc(100svh/var(--site-zoom))] w-full font-sans scroll-mt-20 sm:scroll-mt-24"
    >
      <div
        ref={innerRef}
        className="relative w-full overflow-hidden pt-16 sm:pt-20 md:pt-24 pb-16 sm:pb-20 md:pb-24"
      >
      {/* section background + soft Google-colour glows (fill in last while emerging) */}
      <div data-emerge-bg aria-hidden="true" className="absolute inset-0 pointer-events-none bg-[#F3F4F6]">
        <div className="absolute -bottom-40 left-[20%] w-[520px] h-[520px] rounded-full bg-[#34A853]/10 blur-3xl" />
        <div className="absolute top-[20%] -right-40 w-[460px] h-[460px] rounded-full bg-[#FBBC04]/10 blur-3xl" />
      </div>

      {/* Desktop: heading / expectations / actions on the left, planner on the right.
          Phones: heading → planner → expectations → actions. */}
      <div className="relative w-[94%] sm:w-[90%] md:w-[85%] max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-x-16 gap-y-8 items-start">
        <div className="lg:col-start-1 lg:row-start-1">
          <h2
            className="text-[#202124] font-semibold tracking-tight text-left"
            style={{ fontSize: "clamp(34px, 5vw, 54px)", lineHeight: 1.12, letterSpacing: "-0.035em" }}
          >
            {/* one letter at a time out of the building: A, g, e, n, d, a */}
            {"Agenda".split("").map((ch, i) => (
              <span key={i} data-emerge className="inline-block">
                {ch}
              </span>
            ))}
          </h2>
          {/* then the four colours, one after another */}
          <TitleDashes className="mt-3 sm:mt-4" emerge />
          <p className="mt-6 max-w-[560px] text-[16px] sm:text-[18px] leading-relaxed text-[#3C4043]">
            <Words text="One day of talks, workshops and community in the heart of Madurai. Mark your calendar — tap the highlighted date for time and venue." />
          </p>
        </div>

        <div className="max-w-[560px] lg:col-start-1 lg:row-start-2">
          <ExpectCard />
        </div>

        <div className="flex flex-wrap items-center gap-3 lg:col-start-1 lg:row-start-3">
            <Link
              href="/agenda"
              data-emerge
              className="group inline-flex items-center gap-2 h-[48px] px-6 rounded-full bg-[#303846] text-white text-[15px] font-medium hover:bg-[#202124] transition-colors shadow-sm"
            >
              View full agenda
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          <div data-emerge>
            <AddToCalendar />
          </div>
        </div>

        {/* Planner calendar marking the event date (beside the heading on desktop) */}
        <div className="row-start-2 lg:col-start-2 lg:row-start-1 lg:row-span-3 lg:self-center flex justify-center lg:justify-end">
          <div data-emerge className="w-full max-w-[460px] flex justify-center lg:justify-end">
            <Planner />
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
