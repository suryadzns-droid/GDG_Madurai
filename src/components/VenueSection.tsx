"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { VENUE } from "@/config/venue";
import { siteZoom } from "@/lib/siteZoom";
import { VintageMapBoard, VENUE_ON_BOARD } from "./venue/VintageMapBoard";
import { VenueCity, VenueLabel, CITY_TILT, CITY_YAW } from "./venue/VenueCity";
import { TitleDashes } from "./TitleDashes";

/* ------------------------------------------------------------------ */
/* "Mark your map for DevFest 2026"                                    */
/* Scroll-driven camera: vintage map → Tamil Nadu → region → city →    */
/* venue building with pin. All motion is scrubbed by scroll position. */
/* ------------------------------------------------------------------ */

/** Scroll length (in screen heights) of the zoom, and of the Agenda slide-over after it. */
const ZOOM_SCREENS = 2.8;
export const OVERLAP_SCREENS = 1;

const CLOUDS = [
  { l: 8, t: 12, s: 38 },
  { l: 58, t: 6, s: 42 },
  { l: 30, t: 48, s: 46 },
  { l: 72, t: 52, s: 40 },
  { l: -6, t: 58, s: 36 },
  { l: 44, t: 78, s: 38 },
  { l: 84, t: 22, s: 30 },
];

function CloudLayer({ layerRef }: { layerRef: React.Ref<HTMLDivElement> }) {
  return (
    <div ref={layerRef} className="absolute inset-0 pointer-events-none z-[3] will-change-transform" style={{ opacity: 0 }} aria-hidden="true">
      {CLOUDS.map((c, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${c.l}%`,
            top: `${c.t}%`,
            width: `${c.s}vmax`,
            height: `${c.s * 0.62}vmax`,
            marginLeft: `-${c.s / 4}vmax`,
            marginTop: `-${c.s / 6}vmax`,
            background:
              "radial-gradient(closest-side, rgba(255,255,255,0.97), rgba(255,255,255,0.75) 45%, rgba(255,255,255,0) 100%)",
          }}
        />
      ))}
    </div>
  );
}

/* Card sizes are in em, so the whole card scales with its font-size: fixed on
   phones, and a share of the map's width on larger screens (see the card wrapper). */
function InfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number; style?: React.CSSProperties }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex flex-col items-center text-center px-[0.6em]">
      <Icon className="text-[#202124]" strokeWidth={1.8} style={{ width: "1.45em", height: "1.45em" }} />
      <span className="mt-[0.45em] text-[0.8em] text-[#80868B]">{label}</span>
      <span className="mt-[0.15em] text-[1.05em] font-semibold text-[#202124] leading-snug whitespace-pre-line">
        {value}
      </span>
    </div>
  );
}

/** Date and time side by side, venue underneath. */
function EventInfoCard() {
  return (
    <div className="rounded-[1.35em] bg-[#FFFDF8] border border-[#E8DCC4] shadow-[0_18px_44px_rgba(60,40,10,0.18),0_4px_12px_rgba(60,40,10,0.08)] px-[0.9em] py-[1.15em]">
      <div className="grid grid-cols-2 divide-x divide-[#E6DCC8]">
        <InfoItem icon={CalendarDays} label="Date" value={VENUE.event.dateLabel} />
        {/* "9:00 AM – 4:00 PM" breaks after the dash instead of mid-time */}
        <InfoItem icon={Clock} label="Time" value={VENUE.event.timeLabel.replace(" – ", " –\n")} />
      </div>
      <div className="mt-[1.1em] pt-[1.1em] border-t border-[#E6DCC8]">
        <InfoItem icon={MapPin} label="Venue" value={VENUE.cityLabel} />
      </div>
    </div>
  );
}

export function VenueSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const parchmentRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const skyRef = useRef<HTMLDivElement>(null);
  const clouds1Ref = useRef<HTMLDivElement>(null);
  const clouds2Ref = useRef<HTMLDivElement>(null);
  const regionRef = useRef<HTMLDivElement>(null);
  const cityLayerRef = useRef<HTMLDivElement>(null);
  const cityCamRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const mobileLabelRef = useRef<HTMLDivElement>(null);
  const dimRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);

    const stage = stageRef.current!;
    const ctx = gsap.context(() => {
      // Vector that moves the venue point on the board to the centre of the screen
      const toCentre = () => {
        const s = stage.getBoundingClientRect();
        const f = frameRef.current!.getBoundingClientRect();
        const px = f.left - s.left + (f.width * VENUE_ON_BOARD.x) / 100;
        const py = f.top - s.top + (f.height * VENUE_ON_BOARD.y) / 100;
        // rects are in screen pixels; transforms are in page pixels (differ when the site is zoomed)
        const z = siteZoom();
        return { x: (s.width / 2 - px) / z, y: (s.height / 2 - py) / z };
      };
      const isPhone = () => stage.clientWidth < 768;
      // final camera distance: close in on the venue building
      const cityScale = () => gsap.utils.clamp(0.62, 1.45, stage.clientWidth / 900);

      // Desktop venue card is a flat overlay (always crisp), parked just above the pin
      const placeLabel = () => {
        const label = labelRef.current;
        const pin = pinRef.current;
        if (!label || !pin || isPhone()) return;
        const z = siteZoom();
        const s = stage.getBoundingClientRect();
        const p = pin.getBoundingClientRect();
        const left = (p.left + p.width / 2 - s.left) / z - label.offsetWidth / 2;
        const top = (p.top - s.top) / z - label.offsetHeight - 14;
        label.style.left = `${Math.round(gsap.utils.clamp(12, stage.clientWidth - label.offsetWidth - 12, left))}px`;
        label.style.top = `${Math.round(Math.max(90, top))}px`;
      };

      gsap.set(boardRef.current, { transformOrigin: `${VENUE_ON_BOARD.x}% ${VENUE_ON_BOARD.y}%` });

      // Building growth: three waves, each one element scaled in Z (cheap per frame)
      const waves = gsap.utils.toArray<HTMLElement>("[data-grow-wave]");
      const growth = { w0: 0.01, w1: 0.01, w2: 0.01 };
      const waveValue = (t: number, start: number) => gsap.utils.clamp(0.01, 1, (t - start) / (1 - start));
      const applyGrowth = () => {
        const t = growth.w0; // overall progress 0.01 → 1
        const values = [waveValue(t, 0), waveValue(t, 0.25), waveValue(t, 0.5)];
        waves.forEach((el, i) => {
          el.style.transform = `scale3d(1, 1, ${values[i].toFixed(3)})`;
        });
      };

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        // The stage is CSS-sticky inside a tall section (not a GSAP pin: GSAP's pin
        // spacing is off by the 110% site zoom). Progress runs across the whole
        // section: 2.8 screens of zoom, then 1 screen where the Agenda emerges.
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });

      /* ---- Stage 1: focus on Tamil Nadu --------------------------- */
      tl.to(headingRef.current, { autoAlpha: 0, y: -40, duration: 0.1 }, 0)
        .to(cardRef.current, { autoAlpha: 0, x: -70, duration: 0.12 }, 0.02)
        .to(
          boardRef.current,
          {
            x: () => toCentre().x,
            y: () => toCentre().y,
            scale: 7,
            duration: 0.38,
            ease: "power2.in",
          },
          0
        )
        .to(parchmentRef.current, { autoAlpha: 0, duration: 0.14 }, 0.14)
        .to(".venue-tn-marker, .venue-cloud", { autoAlpha: 0, duration: 0.08 }, 0.16)
        .to(skyRef.current, { autoAlpha: 1, duration: 0.2 }, 0.16);

      /* ---- Stage 2: through the clouds into the region ------------- */
      tl.fromTo(clouds1Ref.current, { autoAlpha: 0, scale: 0.5 }, { autoAlpha: 1, scale: 1.5, duration: 0.12 }, 0.24)
        .to(clouds1Ref.current, { autoAlpha: 0, scale: 3.4, duration: 0.14 }, 0.36)
        .to(boardRef.current, { scale: 14, autoAlpha: 0, duration: 0.1 }, 0.38)
        .fromTo(regionRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08 }, 0.35)
        .fromTo(regionRef.current, { scale: 0.2, rotation: -6 }, { scale: 0.95, rotation: 0, duration: 0.27 }, 0.33)
        .to(regionRef.current, { scale: 2.8, duration: 0.14, ease: "power1.in" }, 0.6)
        .to(regionRef.current, { autoAlpha: 0, duration: 0.08 }, 0.67);

      /* ---- Stage 3: city rises, camera tilts and settles on venue -- */
      tl.fromTo(clouds2Ref.current, { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 0.85, scale: 1.6, duration: 0.08 }, 0.6)
        .to(clouds2Ref.current, { autoAlpha: 0, scale: 3, duration: 0.1 }, 0.68)
        .fromTo(cityLayerRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08 }, 0.63)
        .fromTo(
          cityCamRef.current,
          { scale: 0.28, x: 0, y: 0 },
          {
            scale: () => cityScale(),
            // keep pin + label group centred (phones show the label as a 2D card below)
            x: 0,
            y: () => stage.clientHeight * (isPhone() ? 0.02 : 0.2),
            duration: 0.3,
            ease: "power3.out",
          },
          0.62
        )
        .fromTo(
          planeRef.current,
          { rotationX: 0, rotationZ: -32 },
          { rotationX: CITY_TILT, rotationZ: CITY_YAW, duration: 0.3, ease: "power2.inOut" },
          0.62
        )
        .fromTo(
          growth,
          { w0: 0.01, w1: 0.01, w2: 0.01 },
          { w0: 1, w1: 1, w2: 1, duration: 0.22, onUpdate: applyGrowth, stagger: 0 },
          0.66
        )
        .fromTo("[data-venue-roof]", { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.04 }, 0.84)
        .fromTo(pinRef.current, { autoAlpha: 0, y: -70 }, { autoAlpha: 1, y: 0, duration: 0.06, ease: "back.out(2.2)" }, 0.87)
        .fromTo(labelRef.current, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.06, ease: "power2.out", onStart: placeLabel, onUpdate: placeLabel }, 0.91)
        .fromTo(mobileLabelRef.current, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.06, ease: "power2.out" }, 0.91)
        // hold on the venue for the last part of the zoom
        .to({}, { duration: 0.06 }, 0.97);

      // Overlap phase: the venue stays put (slightly dimmed) while the Agenda
      // section, which overlaps this section by one screen, emerges from the building.
      const zoomEnd = tl.duration();
      tl.to(dimRef.current, { autoAlpha: 1, duration: (zoomEnd * OVERLAP_SCREENS) / ZOOM_SCREENS }, zoomEnd)
        // the venue card steps aside so the Agenda's words can come out of the building
        .to([labelRef.current, mobileLabelRef.current], { autoAlpha: 0, duration: (zoomEnd * 0.12) / ZOOM_SCREENS }, zoomEnd);
    }, stage);

    // Late-loading web fonts can shift the sections above; re-measure once they're in.
    let alive = true;
    document.fonts?.ready.then(() => alive && ScrollTrigger.refresh());

    return () => {
      alive = false;
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="venue"
      className="relative w-full bg-white font-sans"
      // one screen for the sticky stage + the scroll length of the journey
      style={{ height: `calc((100svh + ${(ZOOM_SCREENS + OVERLAP_SCREENS) * 100}vh) / var(--site-zoom))` }}
    >
      <div ref={stageRef} className="sticky top-0 w-full h-[calc(100svh/var(--site-zoom))] min-h-[560px] overflow-hidden bg-white">
        {/* Sky / atmosphere that takes over as the camera descends */}
        <div
          ref={skyRef}
          className="absolute inset-0 z-0"
          style={{
            opacity: 0,
            background: "linear-gradient(180deg, #C9DCF5 0%, #E4EEFB 40%, #F3F6FB 100%)",
          }}
        />

        {/* Initial composition: heading + vintage map + event card */}
        <div className="absolute inset-0 z-[2] flex flex-col">
          <div ref={headingRef} className="w-[94%] sm:w-[90%] md:w-[85%] max-w-[1280px] mx-auto pt-24">
            <h2
              className="text-[#202124] font-semibold tracking-tight text-left"
              style={{ fontSize: "clamp(34px, 5vw, 54px)", lineHeight: 1.12, letterSpacing: "-0.035em" }}
            >
              Mark your map for DevFest 2026
            </h2>
            <TitleDashes className="mt-3 sm:mt-4" />
            <p className="mt-3 text-[15px] sm:text-[17px] font-normal text-[#5F6368] leading-relaxed">
              Discover the destination, explore the journey, and get ready to experience DevFest 2026!
            </p>
          </div>

          {/* Size container: the map is as large as fits both the width AND the
              height left under the heading, so it is never cut off on short screens. */}
          <div className="flex-1 min-h-0 flex items-center justify-center px-[3vw] pt-8 md:pt-6 pb-64 md:pb-5 [container-type:size]">
            <div
              ref={frameRef}
              className="relative [container-type:inline-size]"
              style={{ aspectRatio: "1000 / 480", width: "min(100cqw, 1150px, calc(100cqh * 1000 / 480))" }}
            >
              <div ref={boardRef} className="absolute inset-0 will-change-transform">
                <VintageMapBoard parchmentRef={parchmentRef} />
              </div>
              <div
                ref={cardRef}
                className="absolute left-1/2 -translate-x-1/2 w-full max-w-[340px] top-full mt-5 text-[14px] md:mt-0 md:max-w-none md:translate-x-0 md:left-[6%] md:top-1/2 md:-translate-y-1/2 md:w-[max(29%,17.5em)] md:text-[clamp(11px,1.4cqw,16px)]"
              >
                <EventInfoCard />
              </div>
            </div>
          </div>
        </div>

        {/* Stage 2: regional satellite-style terrain around the venue */}
        <div
          ref={regionRef}
          className="absolute left-1/2 top-1/2 z-[1] w-[180vmax] h-[180vmax] -ml-[90vmax] -mt-[90vmax] bg-cover bg-center will-change-transform"
          style={{
            opacity: 0,
            visibility: "hidden",
            backgroundImage: "url('/images/venue/madurai-region.webp')",
          }}
          aria-hidden="true"
        />

        <CloudLayer layerRef={clouds1Ref} />

        {/* Stage 3: 3D city and the venue */}
        <div
          ref={cityLayerRef}
          className="absolute inset-0 z-[2]"
          style={{ opacity: 0, visibility: "hidden", perspective: "1000px", perspectiveOrigin: "50% 30%" }}
        >
          <div ref={cityCamRef} className="absolute inset-0 will-change-transform" style={{ transformStyle: "preserve-3d" }}>
            <VenueCity planeRef={planeRef} pinRef={pinRef} />
          </div>
          {/* atmospheric perspective: distant city fades into the sky */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(180deg, #CFE0F6 0%, rgba(214,228,246,0.75) 12%, rgba(226,236,248,0) 32%), radial-gradient(ellipse at 50% 60%, transparent 62%, rgba(220,232,247,0.55) 100%)",
            }}
          />
        </div>

        <CloudLayer layerRef={clouds2Ref} />

        {/* Dims the finished scene while the Agenda section slides over it */}
        <div ref={dimRef} className="absolute inset-0 z-[5] bg-[#202124]/25 pointer-events-none" style={{ opacity: 0, visibility: "hidden" }} />

        {/* Desktop: crisp venue card above the pin (positioned by placeLabel) */}
        <div
          ref={labelRef}
          className="hidden md:block absolute z-[4] w-[330px] pointer-events-none"
          style={{ left: 0, top: 0, opacity: 0, visibility: "hidden" }}
        >
          <VenueLabel />
        </div>

        {/* Phones: readable 2D venue card under the 3D scene */}
        <div
          ref={mobileLabelRef}
          className="md:hidden absolute left-4 right-4 bottom-6 z-[4]"
          style={{ opacity: 0, visibility: "hidden" }}
        >
          <VenueLabel />
        </div>
      </div>
    </section>
  );
}
