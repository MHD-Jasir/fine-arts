import type { IndividualFilter, IndividualRow } from "./api/types.ts";
import { filterLabel } from "./format.ts";

function cell(value: string | number) {
  const text = String(value);
  if (/[",\n]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
  return text;
}

export function leaderboardCsv(rows: IndividualRow[]) {
  const header = ["Rank", "Student", "Department", "Year", "Points"];
  const lines = rows.map((row) =>
    [row.rank, row.name, row.departmentName, row.year, row.points].map(cell).join(","),
  );
  return `\uFEFF${[header.join(","), ...lines].join("\n")}`;
}

export function leaderboardFilename(filter: IndividualFilter) {
  return `gulrang-students-${filterLabel(filter).toLowerCase()}.csv`;
}

export function downloadText(filename: string, content: string, mime = "text/csv;charset=utf-8") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
