import type { AdminRole, Permission } from "./api/types.ts";

const ACCESS: Record<Permission, readonly AdminRole[]> = {
  dashboard: ["owner", "results_editor", "schedule_editor", "viewer"],
  students: ["owner", "results_editor"],
  departments: ["owner"],
  events: ["owner", "results_editor"],
  results: ["owner", "results_editor"],
  penalties: ["owner"],
  schedule: ["owner", "schedule_editor"],
  announcements: ["owner", "schedule_editor"],
  templates: ["owner"],
  imports: ["owner", "results_editor"],
  audit: ["owner"],
  settings: ["owner", "results_editor", "schedule_editor", "viewer"],
};

export function can(role: AdminRole, permission: Permission) {
  return ACCESS[permission].includes(role);
}

export const NAV_ITEMS: { permission: Permission; to: string; label: string; group: string }[] = [
  { permission: "dashboard", to: "/admin", label: "Overview", group: "Overview" },
  { permission: "students", to: "/admin/students", label: "Students", group: "Students" },
  { permission: "departments", to: "/admin/departments", label: "Departments", group: "Departments" },
  { permission: "events", to: "/admin/events", label: "Events and results", group: "Events and Results" },
  { permission: "penalties", to: "/admin/penalties", label: "Penalties", group: "Penalties" },
  { permission: "schedule", to: "/admin/schedule", label: "Schedule", group: "Schedule" },
  { permission: "announcements", to: "/admin/announcements", label: "Announcements", group: "Announcements" },
  { permission: "templates", to: "/admin/templates", label: "Result templates", group: "Result Templates" },
  { permission: "imports", to: "/admin/imports", label: "Imports", group: "Imports" },
  { permission: "audit", to: "/admin/audit-logs", label: "Audit logs", group: "Audit Logs" },
  { permission: "settings", to: "/admin/settings", label: "Settings", group: "Settings" },
];

export function roleLabel(role: AdminRole) {
  switch (role) {
    case "owner":
      return "Festival owner";
    case "results_editor":
      return "Results editor";
    case "schedule_editor":
      return "Schedule editor";
    case "viewer":
      return "Viewer";
  }
}
