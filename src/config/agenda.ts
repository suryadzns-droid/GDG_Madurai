/**
 * DevFest Madurai 2026: full-day agenda (the /agenda page).
 * Edit sessions here; times are IST on the event day from src/config/venue.ts.
 */

export type Topic = "ai" | "cloud" | "tools" | "community";
export type Kind = "session" | "keynote" | "workshop" | "panel" | "break";

export interface Session {
  /** 24h IST, e.g. "09:30" */
  start: string;
  end: string;
  /** Time exactly as shown on the page */
  label: string;
  title: string;
  kind: Kind;
  topics: Topic[];
}

export const TOPICS: { id: Topic; label: string; color: string }[] = [
  { id: "ai", label: "AI", color: "#EA4335" },
  { id: "cloud", label: "Cloud", color: "#4285F4" },
  { id: "tools", label: "Developer Tools", color: "#FBBC04" },
  { id: "community", label: "Community", color: "#34A853" },
];

export const KIND_BADGE: Partial<Record<Kind, string>> = {
  keynote: "Keynote",
  workshop: "Hands-on workshop",
  panel: "Panel",
};

export const AGENDA: Session[] = [
  { start: "09:00", end: "09:30", label: "9:00 – 9:30 AM", title: "Registration and networking", kind: "break", topics: [] },
  { start: "09:30", end: "09:45", label: "9:30 – 9:45 AM", title: "Opening remarks and DevFest introduction", kind: "session", topics: ["community"] },
  { start: "09:45", end: "10:30", label: "9:45 – 10:30 AM", title: "What’s Next in AI and Developer Technology?", kind: "keynote", topics: ["ai", "tools"] },
  { start: "10:30", end: "11:15", label: "10:30 – 11:15 AM", title: "Generative AI in Practice: From Ideas to Applications", kind: "session", topics: ["ai"] },
  { start: "11:15", end: "11:30", label: "11:15 – 11:30 AM", title: "Tea break and networking", kind: "break", topics: [] },
  { start: "11:30", end: "12:15", label: "11:30 AM – 12:15 PM", title: "Building with Google Cloud: Tools, Platforms, and Use Cases", kind: "session", topics: ["cloud"] },
  { start: "12:15", end: "13:00", label: "12:15 – 1:00 PM", title: "Developer Tools and Emerging Technologies", kind: "session", topics: ["tools"] },
  { start: "13:00", end: "14:00", label: "1:00 – 2:00 PM", title: "Lunch and community networking", kind: "break", topics: [] },
  { start: "14:00", end: "14:45", label: "2:00 – 2:45 PM", title: "Build a Small AI-Powered Project", kind: "workshop", topics: ["ai"] },
  { start: "14:45", end: "15:30", label: "2:45 – 3:30 PM", title: "Community Talks: Projects, Lessons, and Ideas", kind: "session", topics: ["community"] },
  { start: "15:30", end: "15:45", label: "3:30 – 3:45 PM", title: "Tea break", kind: "break", topics: [] },
  { start: "15:45", end: "16:30", label: "3:45 – 4:30 PM", title: "Careers, Startups, and Building in Tech", kind: "panel", topics: ["community"] },
  { start: "16:30", end: "16:50", label: "4:30 – 4:50 PM", title: "Audience Q&A and community announcements", kind: "session", topics: ["community"] },
  { start: "16:50", end: "17:00", label: "4:50 – 5:00 PM", title: "Closing remarks and group photo", kind: "session", topics: ["community"] },
];
