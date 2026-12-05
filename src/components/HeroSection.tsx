"use client";

import React, { useRef, useEffect } from "react";
import { CalendarDays, Clock } from "lucide-react";
import { HangingGallery } from "./HangingGallery";
import { EventCountdown } from "./EventCountdown";

export function HeroSection() {
  const videoRef = useRef<HTMLVideoElement>(null);

  // Cloudinary video URLs
  const directMp4Url =
    "https://res.cloudinary.com/dmfvslmdo/video/upload/GDG_Hero_section_video.mp4";
  const embedPlayerUrl =
    "https://player.cloudinary.com/embed/?cloud_name=dmfvslmdo&public_id=GDG_Hero_section_video";

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {
        if (videoRef.current) {
          videoRef.current.muted = true;
          videoRef.current.play().catch(() => {});
        }
      });
    }
  }, []);

  return (
    <div className="w-full font-sans bg-white pb-0">
      {/* ========================================================= */}
      {/* 1. CINEMATIC VIDEO SECTION (FULL VIEWPORT HEIGHT)          */}
      {/* ========================================================= */}
      <section className="relative w-full min-h-[calc(100svh/var(--site-zoom))] md:min-h-[max(640px,calc(100svh/var(--site-zoom)))] overflow-hidden bg-black">
        {/* Background Video */}
        <div className="absolute inset-0 w-full h-full overflow-hidden z-0">
          <video
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover object-center"
            autoPlay
            loop
            muted
            playsInline
          >
            <source src={directMp4Url} type="video/mp4" />
            <iframe
              src={`${embedPlayerUrl}&autoplay=true&muted=true&loop=true&controls=false`}
              className="absolute inset-0 w-full h-full border-0 pointer-events-none"
              allow="autoplay; fullscreen"
              title="GDG Madurai Hero Video"
            />
          </video>
        </div>

        {/* Dark overlay keeps white text readable while the video stays visible */}
        <div
          className="absolute inset-0 pointer-events-none z-[1]"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.25) 60%, rgba(0,0,0,0.15) 100%), linear-gradient(180deg, rgba(0,0,0,0.25) 0%, transparent 30%, rgba(0,0,0,0.35) 100%)",
          }}
        />

        {/* Madurai memories hanging from a rope across the full width */}
        <HangingGallery />

        {/* Center: DevFest lockup, date & time, register, countdown */}
        <div className="relative z-[4] w-full min-h-[calc(100svh/var(--site-zoom))] md:min-h-[max(640px,calc(100svh/var(--site-zoom)))] flex flex-col items-center justify-center text-center px-4 pt-[270px] pb-12 md:pt-[120px] md:pb-14">
          <h1 className="sr-only">DevFest Madurai 2026</h1>
          <div
            aria-hidden="true"
            className="flex items-center gap-1 sm:gap-3 md:gap-4 select-none"
            style={{ filter: "drop-shadow(0 4px 20px rgba(0,0,0,0.55))" }}
          >
            <span className="font-bold leading-none text-[#FBBC04] text-[clamp(64px,10vw,150px)] -mt-[0.12em]">
              {"{"}
            </span>
            <div className="flex flex-col items-center">
              <span className="font-bold leading-none text-white tracking-[-0.03em] text-[clamp(46px,6.6vw,108px)]">
                DevFest
              </span>
              <span className="mt-2 sm:mt-3 inline-flex rounded-full border-2 border-white/90 overflow-hidden font-semibold text-[clamp(15px,1.7vw,26px)] leading-none">
                <span className="px-4 sm:px-5 py-1.5 sm:py-2 text-white bg-black/30 backdrop-blur-sm">
                  Madurai
                </span>
                <span className="px-4 sm:px-5 py-1.5 sm:py-2 bg-[#FBBC04] text-[#202124]">
                  2026
                </span>
              </span>
            </div>
            <span className="font-bold leading-none text-[#FBBC04] text-[clamp(64px,10vw,150px)] -mt-[0.12em]">
              {"}"}
            </span>
          </div>

          {/* Date & Time */}
          <div className="mt-7 sm:mt-8 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <time
              dateTime="2026-12-19"
              className="inline-flex items-center gap-2 rounded-full bg-black/30 backdrop-blur-md border border-white/20 px-4 py-2 text-[14px] sm:text-[16px] font-medium text-white"
            >
              <CalendarDays className="w-[18px] h-[18px] text-[#4285F4]" />
              Saturday, December 19, 2026
            </time>
            <span className="inline-flex items-center gap-2 rounded-full bg-black/30 backdrop-blur-md border border-white/20 px-4 py-2 text-[14px] sm:text-[16px] font-medium text-white">
              <Clock className="w-[18px] h-[18px] text-[#FBBC04]" />
              <time dateTime="2026-12-19T09:00+05:30">9:00 AM</time> – <time dateTime="2026-12-19T16:00+05:30">4:00 PM</time> (IST)
            </span>
          </div>

          {/* Register */}
          {/* Button style: Uiverse.io by Randdose (see .register-cta in globals.css) */}
          <div className="mt-6 sm:mt-7">
            <a
              href="https://openmadurai.org/events/7fbfe316-2743-4a3b-80c4-e3910649855d"
              target="_blank"
              rel="noopener noreferrer"
              className="register-cta"
            >
              <span>Register Now</span>
            </a>
          </div>

          {/* Countdown */}
          <div className="mt-8 sm:mt-10">
            <EventCountdown />
          </div>
        </div>
      </section>
    </div>
  );
}
