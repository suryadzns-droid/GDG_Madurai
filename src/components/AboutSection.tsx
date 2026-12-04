import React from "react";
import { TitleDashes } from "./TitleDashes";

const STATS = [
  { value: "1,000+", label: "Developers", color: "#4285F4" },
  { value: "1", label: "Day of Learning", color: "#EA4335" },
];

export function AboutSection() {
  return (
    <section
      id="about"
      className="relative w-full overflow-hidden bg-[#F3F4F6] pt-16 sm:pt-20 md:pt-24 pb-28 sm:pb-36 md:pb-44 scroll-mt-20 sm:scroll-mt-24"
    >
      {/* Community group photo fading up into the page, with a Google-blue tint */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[62%] md:h-[58%] pointer-events-none">
        <div
          className="absolute inset-0 bg-cover bg-no-repeat"
          style={{
            backgroundImage: "url('/images/about/devfest-group.jpg')",
            backgroundPosition: "center 58%",
            maskImage: "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.85) 28%, #000 55%)",
            WebkitMaskImage: "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.85) 28%, #000 55%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(243,244,246,0.55) 0%, rgba(66,133,244,0.18) 45%, rgba(40,70,160,0.55) 100%)",
          }}
        />
      </div>

      {/* Section header: title on the left, matching the other landing-page sections */}
      <div className="relative z-10 w-[94%] sm:w-[90%] md:w-[85%] max-w-[1280px] mx-auto">
        <div className="text-left max-w-[760px]">
          <h2
            className="text-[#202124] font-semibold tracking-tight text-left"
            style={{
              fontSize: "clamp(34px, 5vw, 54px)",
              lineHeight: 1.12,
              letterSpacing: "-0.035em",
            }}
          >
            About Us
          </h2>
          <TitleDashes className="mt-3 sm:mt-4" />
          <p className="mt-3 text-[15px] sm:text-[17px] font-normal text-[#5F6368] leading-relaxed">
            DevFest Madurai 2026 is South Tamil Nadu’s premier, community-led annual developer
            conference, hosted by Google Developer Groups (GDG) Madurai. Scheduled for{" "}
            <strong className="font-semibold text-[#202124]">December 19, 2026</strong>, this
            flagship event brings together over 1000+ passionate developers, engineering students,
            designers, tech founders, and industry experts for a high-impact day of learning,
            innovation, and collaboration.
          </p>
        </div>

        {/* Photo trio with stats */}
        <div className="mt-12 sm:mt-14 md:mt-16 grid grid-cols-2 md:grid-cols-[1fr_1fr_1fr] gap-4 sm:gap-6 md:gap-8 items-start max-w-[960px] mx-auto">
          {/* Left photo */}
          <figure className="order-2 md:order-1 m-0 rounded-[20px] overflow-hidden shadow-[0_14px_36px_rgba(0,0,0,0.14)] aspect-[3/4] transition-transform duration-300 hover:-translate-y-1.5">
            <img
              src="/images/about/devfest-attendees.jpg"
              alt="Attendees smiling as they check in at DevFest"
              loading="lazy"
              className="w-full h-full object-cover object-[22%_center]"
            />
          </figure>

          {/* Center: stats + framed auditorium photo */}
          <div className="order-1 md:order-2 col-span-2 md:col-span-1 flex flex-col items-center">
            <div className="flex items-start justify-center gap-10 sm:gap-12 mb-5 md:mb-6">
              {STATS.map((stat) => (
                <div key={stat.label} className="flex flex-col items-center">
                  <span
                    className="text-[28px] sm:text-[32px] font-bold leading-none"
                    style={{ color: stat.color }}
                  >
                    {stat.value}
                  </span>
                  <span className="mt-1.5 text-[13px] sm:text-[14px] text-[#3C4043]">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
            <figure className="m-0 w-full max-w-[420px] md:max-w-none rounded-[26px] bg-white p-2 sm:p-2.5 shadow-[0_18px_44px_rgba(0,0,0,0.18)] transition-transform duration-300 hover:-translate-y-1.5">
              <img
                src="/images/about/devfest-auditorium.jpg"
                alt="A packed auditorium of developers at DevFest Madurai"
                loading="lazy"
                className="block w-full aspect-[3/4] object-cover object-center rounded-[20px]"
              />
            </figure>
          </div>

          {/* Right photo */}
          <figure className="order-3 m-0 rounded-[20px] overflow-hidden shadow-[0_14px_36px_rgba(0,0,0,0.14)] aspect-[3/4] transition-transform duration-300 hover:-translate-y-1.5">
            <img
              src="/images/about/devfest-speaker.jpg"
              alt="A speaker presenting at DevFest Madurai"
              loading="lazy"
              className="w-full h-full object-cover object-top"
            />
          </figure>
        </div>
      </div>
    </section>
  );
}
