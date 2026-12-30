import type { IndividualFilter, ScheduleStatus, Year } from "./api/types.ts";

const WHEN = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

const DAY = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

export function formatWhen(iso: string | null | undefined) {
  if (!iso) return "—";
  return WHEN.format(new Date(iso));
}

export function formatDay(isoDate: string) {
  return DAY.format(new Date(`${isoDate}T00:00:00+05:30`));
}

export function formatPoints(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function yearLabel(year: Year) {
  switch (year) {
    case "1":
      return "1st year";
    case "2":
      return "2nd year";
    case "3":
      return "3rd year";
    case "PG1":
      return "PG 1";
    case "PG2":
      return "PG 2";
  }
}

export const POSITION_LABEL = {
  1: "First",
  2: "Second",
  3: "Third",
} as const;

export const FILTERS: { id: IndividualFilter; label: string; hint: string }[] = [
  { id: "overall", label: "Overall", hint: "All published individual points" },
  { id: "sargapradipa", label: "Sargapradipa", hint: "Offstage, all genders" },
  { id: "kalapratibha", label: "Kalapratibha", hint: "Onstage, male" },
  { id: "kalathilakam", label: "Kalathilakam", hint: "Onstage, female" },
];

export function filterLabel(filter: IndividualFilter) {
  return FILTERS.find((item) => item.id === filter)?.label ?? "Overall";
}

export function stageLabel(stage: "onstage" | "offstage") {
  return stage === "onstage" ? "Onstage" : "Offstage";
}

export function participationLabel(kind: "individual" | "group") {
  return kind === "individual" ? "Individual" : "Group";
}

export function scheduleStatusLabel(status: ScheduleStatus) {
  switch (status) {
    case "scheduled":
      return "Scheduled";
    case "ongoing":
      return "Ongoing";
    case "delayed":
      return "Delayed";
    case "completed":
      return "Completed";
    case "cancelled":
      return "Cancelled";
  }
}

export function resultStatusLabel(status: "draft" | "published" | "recalled" | "superseded") {
  switch (status) {
    case "draft":
      return "Draft";
    case "published":
      return "Published";
    case "recalled":
      return "Recalled";
    case "superseded":
      return "Superseded";
  }
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
}
