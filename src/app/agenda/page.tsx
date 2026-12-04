import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Clock, MapPin } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { FooterSection } from "@/components/FooterSection";
import { SmoothAnchorScroll } from "@/components/SmoothAnchorScroll";
import { TitleDashes } from "@/components/TitleDashes";
import { AddToCalendar } from "@/components/AgendaSection";
import { AgendaTimeline } from "@/components/agenda/AgendaTimeline";
import { VENUE } from "@/config/venue";

export const metadata: Metadata = {
  title: "Agenda | DevFest Madurai 2026",
  description:
    "The full DevFest Madurai 2026 schedule: keynotes, AI and Google Cloud sessions, a hands-on workshop, community talks and a careers panel.",
};

export default function AgendaPage() {
  return (
    <div className="min-h-screen bg-[#F3F4F6] text-[#202124] font-sans antialiased">
      <SmoothAnchorScroll />
      <Navbar solid />

      <main className="pt-28 sm:pt-32 pb-20 sm:pb-24">
        <div className="w-[94%] sm:w-[90%] md:w-[85%] max-w-[1100px] mx-auto">
          <Link
            href="/#agenda"
            className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#5F6368] hover:text-[#1A73E8] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to home
          </Link>

          {/* Header */}
          <h1
            className="mt-5 text-[#202124] font-semibold tracking-tight text-left"
            style={{ fontSize: "clamp(34px, 5vw, 54px)", lineHeight: 1.12, letterSpacing: "-0.035em" }}
          >
            One day. Endless tech possibilities.
          </h1>
          <TitleDashes className="mt-3 sm:mt-4" />
          <p className="mt-5 max-w-[760px] text-[15px] sm:text-[17px] leading-relaxed text-[#5F6368]">
            Kick off with inspiring talks, explore AI and Google Cloud, get hands-on with technology, and wrap up
            with conversations that bring the developer community together.
          </p>

          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-[#3C4043]">
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-[#4285F4]" />
              {VENUE.event.longDateLabel}
            </span>
            <span className="inline-flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#FBBC04]" />
              All times IST
            </span>
            <span className="inline-flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#EA4335]" />
              {VENUE.cityLabel}
              {VENUE.isPlaceholder && <span className="text-[#B06000]">(venue TBA)</span>}
            </span>
          </div>

          {/* Call to action bar (like the reference) */}
          <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[24px] bg-white border border-[#E8EAED] px-5 sm:px-6 py-4 sm:py-5">
            <p className="text-[15px] sm:text-[16px] font-medium text-[#202124]">
              Haven&apos;t registered yet? Save your spot and add the day to your calendar.
            </p>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <AddToCalendar />
              <a
                href={VENUE.event.registerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center h-[48px] px-6 rounded-full bg-[#4285F4] text-white text-[15px] font-medium hover:bg-[#1A73E8] transition-colors shadow-sm"
              >
                Register now
              </a>
            </div>
          </div>

          {/* Timeline */}
          <div className="mt-8">
            <AgendaTimeline />
          </div>
        </div>
      </main>

      <FooterSection />
    </div>
  );
}
