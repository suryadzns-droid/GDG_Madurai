"use client";

import { useEffect } from "react";

/**
 * Smooth scrolling for in-page links (#about, /#venue, ...).
 *
 * This replaces `html { scroll-behavior: smooth }`, which conflicts with GSAP
 * ScrollTrigger: ScrollTrigger re-measures the page by jumping the scroll
 * position, and CSS smooth scrolling turned those jumps into animations, so the
 * venue zoom started and reversed at the wrong positions.
 */
export function SmoothAnchorScroll() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank") return;
      // Same-page links: "#id", "/#id" or "/" while already on "/"
      const raw = link.getAttribute("href") ?? "";
      const onHome = location.pathname === "/";
      let hash: string;
      if (raw.startsWith("#")) hash = raw;
      else if (onHome && raw.startsWith("/#")) hash = raw.slice(1);
      else if (onHome && raw === "/") hash = "#";
      else return;
      const target = hash === "#" ? null : document.getElementById(decodeURIComponent(hash.slice(1)));
      if (hash !== "#" && !target) return;
      e.preventDefault();
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
      if (target) target.scrollIntoView({ behavior, block: "start" });
      else window.scrollTo({ top: 0, behavior });
      history.pushState(null, "", hash === "#" ? location.pathname + location.search : hash);
    };
    // capture phase: runs before next/link, so same-page links scroll smoothly
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
