import { z } from "zod";

export const yearSchema = z.enum(["1", "2", "3", "PG1", "PG2"]);
export const genderSchema = z.enum(["male", "female", "other"]);

export const studentSchema = z.object({
  fullName: z.string().trim().min(2, "Enter the student's full name."),
  studentCode: z.string().trim().max(32).optional(),
  departmentId: z.string().min(1, "Select a department."),
  year: yearSchema,
  gender: genderSchema,
});

export const departmentSchema = z.object({
  name: z.string().trim().min(2, "Enter a department name."),
  code: z.string().trim().min(2, "Enter a short code.").max(12),
  displayOrder: z.number().int().min(0, "Display order cannot be negative."),
});

export const eventSchema = z.object({
  name: z.string().trim().min(2, "Enter an event name."),
  code: z.string().trim().max(24).optional(),
  participationType: z.enum(["individual", "group"]),
  description: z.string().trim().max(500).optional(),
});

export const groupEntrySchema = z.object({
  groupLabel: z.string().trim().min(1, "Enter a group label."),
  departmentId: z.string().min(1, "Select the group's department."),
  memberIds: z.array(z.string()).min(1, "Add at least one student."),
});

export const recallSchema = z.object({
  reason: z.enum([
    "incorrect_winner",
    "incorrect_position",
    "incorrect_members",
    "incorrect_department",
    "incorrect_points",
    "other",
  ]),
  justification: z.string().trim().min(8, "Explain why this result is being recalled."),
  confirm: z.boolean().refine((value) => value, "Confirm the recall before continuing."),
});

export const penaltySchema = z.object({
  departmentId: z.string().min(1, "Select a department."),
  amount: z.number().positive("Enter a deduction greater than zero."),
  remarks: z.string().trim().min(8, "Add a justification of at least a few words."),
  confirm: z.boolean().refine((value) => value, "Confirm this leaderboard deduction."),
});

export const scheduleSchema = z.object({
  title: z.string().trim().min(2, "Enter a title."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date."),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  venue: z.string().trim().min(2, "Enter a venue."),
  status: z.enum(["scheduled", "ongoing", "delayed", "completed", "cancelled"]),
  eventId: z.string().optional(),
  note: z.string().trim().max(500).optional(),
});

export const announcementSchema = z.object({
  title: z.string().trim().min(3, "Enter a title."),
  body: z.string().trim().min(3, "Write the announcement."),
  type: z.enum(["general", "result", "schedule", "urgent"]),
  priority: z.enum(["normal", "high"]),
  eventId: z.string().optional(),
  expiresAt: z.string().optional(),
});

export function fieldErrors(error: z.ZodError) {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (key && !errors[key]) errors[key] = issue.message;
  }
  return errors;
}
