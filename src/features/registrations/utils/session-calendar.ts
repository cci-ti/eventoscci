import type { RegistrationActivitySession } from "@/features/registrations/types/registration.types";

function text(value: string) {
  return value.replace(/(?:https?:\/\/|www\.)\S+/gi, "").replace(/[\r\n]+/g, " ")
    .replace(/[\\,;]/g, "\\$&").trim();
}

function fold(line: string) {
  const encoder = new TextEncoder();
  let bytes = 0;
  let output = "";
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (bytes + size > 75) { output += "\r\n "; bytes = 1; }
    output += char;
    bytes += size;
  }
  return output;
}

function stamp(date: Date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

export function sessionCalendar(slug: string, title: string, location: string, sessions: RegistrationActivitySession[]) {
  const created = stamp(new Date());
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//CCI//Actividades//ES"];
  for (const session of sessions) {
    const start = new Date(session.starts_at);
    if (!Number.isFinite(start.getTime())) continue;
    const end = session.ends_at ? new Date(session.ends_at) : null;
    const id = slug.replace(/[^a-z0-9-]/gi, "");
    lines.push("BEGIN:VEVENT", "UID:" + id + "-" + stamp(start) + "@eventoscci", "DTSTAMP:" + created,
      "DTSTART:" + stamp(start), "SUMMARY:" + text(title));
    if (end && end > start) lines.push("DTEND:" + stamp(end));
    if (text(location)) lines.push("LOCATION:" + text(location));
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(lines.map(fold).join("\r\n") + "\r\n");
}
