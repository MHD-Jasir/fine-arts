export type Year = "1" | "2" | "3" | "PG1" | "PG2";
export type Gender = "male" | "female" | "other";
export type ParticipationType = "individual" | "group";
export type StageType = "onstage" | "offstage";
export type ResultStatus = "draft" | "published" | "recalled" | "superseded";
export type ScheduleStatus = "scheduled" | "ongoing" | "delayed" | "completed" | "cancelled";
export type AnnouncementStatus = "draft" | "published" | "archived";
export type AnnouncementType = "general" | "result" | "schedule" | "urgent";
export type Priority = "normal" | "high";
export type Position = 1 | 2 | 3;
export type IndividualFilter = "overall" | "sargapradipa" | "kalapratibha" | "kalathilakam";
export type AdminRole = "owner" | "results_editor" | "schedule_editor" | "viewer";
export type Permission =
  | "dashboard"
  | "students"
  | "departments"
  | "events"
  | "results"
  | "penalties"
  | "schedule"
  | "announcements"
  | "templates"
  | "imports"
  | "audit"
  | "settings";
export type RecallReason =
  | "incorrect_winner"
  | "incorrect_position"
  | "incorrect_members"
  | "incorrect_department"
  | "incorrect_points"
  | "other";

export interface Page<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
}

export interface FestivalMeta {
  collegeName: string;
  festivalName: string;
  yearLabel: string;
  startsOn: string;
  endsOn: string;
  introduction: string;
  contactEmail: string | null;
  dataSource: "preview" | "live";
}

export interface Department {
  id: string;
  name: string;
  code: string;
  active: boolean;
  displayOrder: number;
}

export interface Student {
  id: string;
  fullName: string;
  studentCode: string | null;
  departmentId: string;
  departmentName: string;
  year: Year;
  gender: Gender;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PublicStudent {
  id: string;
  fullName: string;
  departmentName: string;
  year: Year;
  totalPoints: number;
  achievements: Achievement[];
}

export interface Achievement {
  eventId: string;
  eventName: string;
  participationType: ParticipationType;
  stageType: StageType;
  position: Position;
  points: number;
  groupLabel: string | null;
  members: { id: string; name: string }[];
}

export interface AdminStudentDetail extends Student {
  achievements: Achievement[];
  entries: { eventId: string; eventName: string; label: string }[];
}

export interface FestivalEvent {
  id: string;
  name: string;
  code: string | null;
  participationType: ParticipationType;
  stageType: StageType;
  description: string;
  source: "manual" | "imported";
  active: boolean;
  resultStatus: ResultStatus | "none";
  updatedAt: string;
}

export interface Member {
  id: string;
  fullName: string;
  departmentName: string;
  year: Year;
  gender: Gender;
}

export interface Entry {
  id: string;
  eventId: string;
  kind: ParticipationType;
  groupLabel: string | null;
  departmentId: string | null;
  departmentName: string | null;
  members: Member[];
}

export interface Winner {
  id: string;
  position: Position;
  active: boolean;
  entry: Entry;
  recall: { reason: RecallReason; justification: string; adminName: string; at: string } | null;
}

export interface ResultRevision {
  id: string;
  eventId: string;
  eventName: string;
  participationType: ParticipationType;
  stageType: StageType;
  revisionNumber: number;
  status: ResultStatus;
  winnerCount: number;
  createdBy: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface ResultRevisionDetail extends ResultRevision {
  winners: Winner[];
}

export interface ScoreRow {
  position: Position;
  label: string;
  individualPointsEach: number;
  departmentPoints: number;
  members: { name: string; points: number }[];
}

export interface ScorePreview {
  rows: ScoreRow[];
  aggregateIndividualPoints: number;
  aggregateDepartmentPoints: number;
  errors: string[];
  warnings: string[];
}

export interface HistoryEvent {
  id: string;
  revisionId: string;
  revisionNumber: number;
  action: string;
  target: string;
  reason: string | null;
  justification: string | null;
  adminName: string;
  at: string;
}

export interface DepartmentStanding {
  rank: number;
  departmentId: string;
  departmentName: string;
  earnedPoints: number;
  penaltyDeductions: number;
  finalPoints: number;
}

export interface IndividualRow {
  rank: number;
  studentId: string;
  name: string;
  departmentId: string;
  departmentName: string;
  year: Year;
  points: number;
}

export interface IndividualLeaderboard {
  filter: IndividualFilter;
  rows: IndividualRow[];
  departments: { id: string; name: string }[];
}

export interface PublishedResultCard {
  eventId: string;
  name: string;
  participationType: ParticipationType;
  stageType: StageType;
  publishedAt: string;
}

export interface PublishedResultsPage extends Page<PublishedResultCard> {
  publishedTotal: number;
}

export interface PublicWinner {
  position: Position;
  label: string;
  departmentName: string;
  groupLabel: string | null;
  members: { id: string; name: string }[];
}

export interface PublishedResult {
  availability: "published" | "withdrawn";
  eventId: string;
  name: string;
  participationType: ParticipationType;
  stageType: StageType;
  publishedAt: string | null;
  message: string | null;
  winners: PublicWinner[];
}

export interface ScheduleItem {
  id: string;
  eventId: string | null;
  title: string;
  date: string;
  startTime: string | null;
  endTime: string | null;
  venue: string;
  status: ScheduleStatus;
  note: string | null;
  updatedAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  type: AnnouncementType;
  priority: Priority;
  status: AnnouncementStatus;
  eventId: string | null;
  eventName: string | null;
  publishedAt: string | null;
  expiresAt: string | null;
  updatedAt: string;
}

export interface Penalty {
  id: string;
  departmentId: string;
  departmentName: string;
  amount: number;
  remarks: string;
  adminName: string;
  createdAt: string;
  reversed: boolean;
  reversalReason: string | null;
  reversedAt: string | null;
}

export interface TemplateField {
  key: "eventTitle" | "date" | "first" | "second" | "third";
  x: number;
  y: number;
  maxWidth: number;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  align: "left" | "center" | "right";
  lineHeight: number;
  color: string;
}

export interface PosterTemplate {
  id: string;
  name: string;
  imageUrl: string;
  width: number;
  height: number;
  active: boolean;
  fields: TemplateField[];
  updatedAt: string;
}

export interface PosterData {
  eventName: string;
  dateLabel: string;
  first: string;
  second: string;
  third: string;
}

export interface UploadTicket {
  uploadUrl: string;
  storagePath: string;
  headers: Record<string, string>;
}

export interface AdminProfile {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  active: boolean;
}

export interface DashboardSummary {
  activeStudents: number;
  activeDepartments: number;
  activeEvents: number;
  publishedResults: number;
  draftsToReview: number;
  recentAnnouncements: Announcement[];
  upcomingSchedule: ScheduleItem[];
  recentActivity: HistoryEvent[];
}

export interface ImportRow {
  index: number;
  status: "new" | "update" | "invalid";
  name: string;
  messages: string[];
  selectedByDefault: boolean;
}

export interface ImportReport {
  token: string | null;
  rows: ImportRow[];
  summary: { created: number; updated: number; skipped: number; invalid: number };
  committed: boolean;
}

export interface ImportJob {
  id: string;
  kind: "events" | "schedule";
  createdAt: string;
  adminName: string;
  summary: string;
}

export interface StudentInput {
  fullName: string;
  studentCode?: string;
  departmentId: string;
  year: Year;
  gender: Gender;
  confirmDuplicate?: boolean;
}

export interface DepartmentInput {
  name: string;
  code: string;
  displayOrder: number;
  active?: boolean;
}

export interface EventInput {
  name: string;
  code?: string;
  participationType: ParticipationType;
  description?: string;
}

export interface GroupEntryInput {
  groupLabel: string;
  departmentId: string;
  memberIds: string[];
}

export interface WinnerInput {
  entryId: string;
  position: Position;
}

export interface RecallInput {
  reason: RecallReason;
  justification: string;
}

export interface PenaltyInput {
  departmentId: string;
  amount: number;
  remarks: string;
}

export interface ScheduleInput {
  eventId?: string;
  title: string;
  date: string;
  startTime?: string;
  endTime?: string;
  venue: string;
  status: ScheduleStatus;
  note?: string;
}

export interface AnnouncementInput {
  title: string;
  body: string;
  type: AnnouncementType;
  priority: Priority;
  eventId?: string;
  expiresAt?: string;
}

export interface EventImportRow {
  name?: string;
  code?: string;
  participationType?: string;
  stageType?: string;
  description?: string;
}

export interface ScheduleImportRow {
  title?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  venue?: string;
  status?: string;
  eventCode?: string;
  note?: string;
}

export const RECALL_REASONS: { value: RecallReason; label: string }[] = [
  { value: "incorrect_winner", label: "Incorrect winner information" },
  { value: "incorrect_position", label: "Incorrect position/ranking" },
  { value: "incorrect_members", label: "Incorrect student or group members" },
  { value: "incorrect_department", label: "Incorrect department information" },
  { value: "incorrect_points", label: "Incorrect points calculation" },
  { value: "other", label: "Other" },
];

export const YEARS: Year[] = ["1", "2", "3", "PG1", "PG2"];
export const GENDERS: Gender[] = ["male", "female", "other"];
export const SCHEDULE_STATUSES: ScheduleStatus[] = [
  "scheduled",
  "ongoing",
  "delayed",
  "completed",
  "cancelled",
];
