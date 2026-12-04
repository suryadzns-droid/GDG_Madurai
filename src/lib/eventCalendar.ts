import { VENUE } from "@/config/venue";

/** "Add to calendar" helpers for the DevFest event (all data from src/config/venue.ts). */

const ev = VENUE.event;
// While the venue is a placeholder, calendars get the city, not the dummy address.
const location = VENUE.isPlaceholder ? VENUE.cityLabel : VENUE.address;
const details = `${ev.summary}\n\nRegister: ${ev.registerUrl}`;

/** 2026-12-19T09:00:00+05:30 → 20261219T033000Z */
function utcStamp(iso: string) {
  return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export function googleCalendarUrl() {
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: ev.title,
    dates: `${utcStamp(ev.startISO)}/${utcStamp(ev.endISO)}`,
    details,
    location,
  });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

export function outlookCalendarUrl() {
  const p = new URLSearchParams({
    path: "/calendar/action/compose",
    rru: "addevent",
    subject: ev.title,
    startdt: new Date(ev.startISO).toISOString(),
    enddt: new Date(ev.endISO).toISOString(),
    body: details,
    location,
  });
  return `https://outlook.live.com/calendar/0/deeplink/compose?${p.toString()}`;
}

function icsEscape(s: string) {
  return s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

/** Downloads an .ics file (Apple Calendar, Outlook desktop, etc.). Browser only. */
export function downloadIcs() {
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GDG Madurai//DevFest//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:devfest-madurai-${utcStamp(ev.startISO)}@gdgmadurai`,
    `DTSTAMP:${utcStamp(new Date().toISOString())}`,
    `DTSTART:${utcStamp(ev.startISO)}`,
    `DTEND:${utcStamp(ev.endISO)}`,
    `SUMMARY:${icsEscape(ev.title)}`,
    `DESCRIPTION:${icsEscape(details)}`,
    `LOCATION:${icsEscape(location)}`,
    `URL:${ev.registerUrl}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "devfest-madurai-2026.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
