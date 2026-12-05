import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { AboutSection } from "@/components/AboutSection";
import { SpeakersCarouselSection } from "@/components/SpeakersCarouselSection";
import { VenueSection } from "@/components/VenueSection";
import { AgendaSection } from "@/components/AgendaSection";
import { ScrollTypographySection } from "@/components/ScrollTypographySection";
import { TeamIdCardsSection } from "@/components/TeamIdCardsSection";
import { FooterSection } from "@/components/FooterSection";
import { SmoothAnchorScroll } from "@/components/SmoothAnchorScroll";
import { IntroOverlay } from "@/components/IntroOverlay";

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-[#202124] font-sans antialiased selection:bg-[#4285F4]/20 selection:text-[#202124]">
      <IntroOverlay />
      <SmoothAnchorScroll />
      <Navbar />
      <main>
        <HeroSection />
        <AboutSection />
        <SpeakersCarouselSection />
        <VenueSection />
        <AgendaSection />
        <ScrollTypographySection />
        <TeamIdCardsSection />
      </main>
      <FooterSection />
    </div>
  );
}
