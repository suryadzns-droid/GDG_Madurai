/**
 * DevFest 2026 venue: the single source of truth for the venue section.
 *
 * ⚠️ PLACEHOLDER DATA: the real venue has not been announced yet.
 * Replace the values below when it is confirmed. Every part of the venue
 * section (info card, map marker, camera target and the final 3D label)
 * reads from this object, so nothing else needs to change.
 */
export const VENUE = {
  /** Set to false once the details below are real. Shows a "placeholder" badge while true. */
  isPlaceholder: true,

  name: "DevFest 2026 Venue",
  /** Short label shown in the "Venue" column of the info card. */
  cityLabel: "Madurai, Tamil Nadu",
  address: "Dummy Venue, Madurai, Tamil Nadu",
  description: "The destination for DevFest 2026.",

  /**
   * DUMMY coordinates (Madurai city centre). The scroll animation zooms into
   * this exact point on the Tamil Nadu map, so update it with the real venue.
   */
  coordinates: { lat: 9.9252, lng: 78.1198 },

  event: {
    title: "DevFest Madurai 2026",
    /** Start / end in IST. Used by the countdown, the agenda calendar and "Add to calendar". */
    startISO: "2026-12-19T09:00:00+05:30",
    endISO: "2026-12-19T16:00:00+05:30",
    dateLabel: "Dec 19, 2026",
    longDateLabel: "Saturday, December 19, 2026",
    timeLabel: "9:00 AM – 4:00 PM",
    summary:
      "South Tamil Nadu's community-led developer conference by GDG Madurai: talks, workshops and community.",
    registerUrl: "https://openmadurai.org/events/7fbfe316-2743-4a3b-80c4-e3910649855d",
  },
} as const;

export type Venue = typeof VENUE;
