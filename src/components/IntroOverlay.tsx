"use client";

import React, { useEffect, useRef, useState } from "react";
import { Play, SkipForward } from "lucide-react";

/* ------------------------------------------------------------------ */
/* Full-screen DevFest logo intro. Plays every time the site is opened */
/* (each full page load). When it ends, or on "Skip intro", it fades   */
/* into the landing page. It does not replay when coming back to the   */
/* home page from another page of the site (client-side navigation).   */
/* ------------------------------------------------------------------ */

const VIDEO_SRC = "/video/DevFest_logo_animation_sequence_ff595636.mp4";
const FADE_MS = 700;
// matches the video's own background so letterboxing is invisible
const BG = "#F1EEE9";
// soft fade on all four edges of the video so it melts into BG on any screen shape
const EDGE_FADE =
  "linear-gradient(to bottom, transparent 0%, #000 14%, #000 86%, transparent 100%), linear-gradient(to right, transparent 0%, #000 8%, #000 92%, transparent 100%)";

// Lock page scrolling from the very first paint (before React has loaded)
const PRE_PAINT = `try{document.documentElement.classList.add("intro-playing")}catch(e){}`;

// Client-only flag: true once the intro has run during this page load
let introRanThisPageLoad = false;

type Phase = "playing" | "blocked" | "leaving" | "done";

export function IntroOverlay() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState<Phase>(() =>
    typeof window !== "undefined" && introRanThisPageLoad ? "done" : "playing"
  );
  const [progress, setProgress] = useState(0);

  const finish = () => setPhase((p) => (p === "playing" || p === "blocked" ? "leaving" : p));

  const start = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true; // browsers only autoplay muted video
    video
      .play()
      .then(() => setPhase((p) => (p === "blocked" ? "playing" : p)))
      .catch(() => setPhase((p) => (p === "playing" ? "blocked" : p))); // show a Play button
  };

  useEffect(() => {
    if (phase === "done") {
      // coming back to "/" inside the site: no intro, page must scroll
      document.documentElement.classList.remove("intro-playing");
      return;
    }
    introRanThisPageLoad = true;
    document.documentElement.classList.add("intro-playing");
    window.scrollTo(0, 0);
    start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fade out, then remove and release the page at the top
  useEffect(() => {
    if (phase !== "leaving") return;
    window.scrollTo(0, 0);
    const t = setTimeout(() => {
      setPhase("done");
      document.documentElement.classList.remove("intro-playing");
    }, FADE_MS);
    return () => clearTimeout(t);
  }, [phase]);

  // Esc also skips
  useEffect(() => {
    if (phase !== "playing" && phase !== "blocked") return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && finish();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase]);

  if (phase === "done") return null;

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: PRE_PAINT }} />
      <div
        id="devfest-intro"
        role="dialog"
        aria-label="DevFest Madurai 2026 intro"
        className="fixed inset-0 z-[200] flex items-center justify-center transition-opacity ease-out"
        style={{
          backgroundColor: BG,
          opacity: phase === "leaving" ? 0 : 1,
          transitionDuration: `${FADE_MS}ms`,
          pointerEvents: phase === "leaving" ? "none" : "auto",
        }}
      >
        <video
          ref={videoRef}
          src={VIDEO_SRC}
          // Wide screens: fill the screen. Tall screens: show the whole logo and fade
          // the video's edges into the matching background so no box is visible.
          className="w-full h-full object-contain [@media(min-aspect-ratio:4/3)]:object-cover"
          style={{
            maskImage: EDGE_FADE,
            WebkitMaskImage: EDGE_FADE,
            maskComposite: "intersect",
            WebkitMaskComposite: "source-in",
          }}
          autoPlay
          muted
          playsInline
          preload="auto"
          onEnded={finish}
          onError={finish}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            if (v.duration) setProgress(v.currentTime / v.duration);
          }}
        />

        {/* Autoplay blocked by the browser: let the visitor start it */}
        {phase === "blocked" && (
          <button
            type="button"
            onClick={start}
            className="absolute inset-0 m-auto w-20 h-20 rounded-full bg-[#202124]/85 text-white flex items-center justify-center shadow-xl hover:scale-105 transition-transform"
            aria-label="Play intro"
          >
            <Play className="w-8 h-8 ml-1" fill="currentColor" />
          </button>
        )}

        {/* Skip, at the top edge */}
        <button
          type="button"
          onClick={finish}
          className="absolute top-5 right-5 sm:top-7 sm:right-8 inline-flex items-center gap-2 h-11 px-5 rounded-full bg-[#202124]/85 text-white text-[14px] font-medium backdrop-blur-sm shadow-lg hover:bg-[#202124] transition-colors"
        >
          Skip intro
          <SkipForward className="w-4 h-4" />
        </button>

        {/* Progress, in the Google colours */}
        <div className="absolute left-0 right-0 bottom-0 h-[3px] bg-black/5" aria-hidden="true">
          <div
            className="h-full"
            style={{
              width: `${progress * 100}%`,
              background: "linear-gradient(90deg, #4285F4, #EA4335, #FBBC04, #34A853)",
              transition: "width 250ms linear",
            }}
          />
        </div>
      </div>
    </>
  );
}
