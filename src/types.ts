export type SupportedLanguage = "hi" | "bn" | "or" | "ta" | "te" | "en";

export interface LanguageInfo {
  code: SupportedLanguage;
  nativeName: string;
  englishName: string;
  region: string;
  flagIcon: string;
  greetingVoice: string;
}

export interface NoticeActionStep {
  icon: string;
  label: Record<string, string>;
  description: Record<string, string>;
}

export interface NoticeAudio {
  language: SupportedLanguage;
  audioUrl?: string;
  transcript: string;
  durationSec?: number;
}

export interface Notice {
  id: string;
  shortCode: string;
  title: Record<string, string>;
  category: "safety" | "hr" | "shift" | "health" | "emergency";
  priority: "high" | "medium" | "critical";
  departments: string[];
  validFrom: string;
  validTo: string;
  summary: Record<string, string>;
  pictogramUrl: string;
  actionSteps: NoticeActionStep[];
  audios: Record<string, NoticeAudio>;
  createdAt: string;
  author: string;
  viewsCount: number;
  audioPlaysCount: number;
  feedbackStats: {
    thumbsUp: number;
    thumbsDown: number;
    neededHelp: number;
  };
}

export interface WorkerShift {
  date: string;
  dayOfWeek: string;
  shiftType: "morning" | "evening" | "night" | "general" | "off";
  shiftTime: string;
  isOvertime: boolean;
  otHours?: number;
  department: string;
  station: string;
  supervisor: string;
}

export interface WorkerProfile {
  id: string;
  name: string;
  primaryLanguage: SupportedLanguage;
  nativeState: string;
  department: string;
  line: string;
  designation: string;
  contactNumber: string;
  leaveBalance: {
    casual: number;
    sick: number;
    earned: number;
  };
  shifts: WorkerShift[];
  currentPayPeriod: {
    month: string;
    grossPay: number;
    daysWorked: number;
    otHours: number;
    otPay: number;
    netPay: number;
    deductions: number;
    disbursalDate: string;
  };
}

export interface Grievance {
  id: string;
  workerId?: string;
  isAnonymous: boolean;
  department: string;
  category: "safety_hazard" | "unpaid_ot_wage" | "supervisor_harassment" | "hostel_food_sanitation" | "medical_health" | "other";
  language: SupportedLanguage;
  audioBase64?: string;
  originalTranscript: string;
  englishTranslation: string;
  priority: "urgent" | "normal" | "high";
  status: "submitted" | "under_investigation" | "action_taken" | "resolved";
  assignedTo?: string;
  supervisorNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsSummary {
  totalViews: number;
  totalAudioPlays: number;
  audioRatioPercent: number;
  totalGrievances: number;
  openGrievances: number;
  activeKiosksCount: number;
  departments: string[];
  languages: string[];
  heatmap: Record<string, Record<string, { views: number; plays: number; coldSpot: boolean }>>;
  coverageGaps: Array<{
    noticeId: string;
    shortCode: string;
    title: string;
    missingLangs: string[];
    hasGap: boolean;
  }>;
  topNotices: Array<{
    id: string;
    shortCode: string;
    title: string;
    viewsCount: number;
    audioPlaysCount: number;
    category: string;
  }>;
  grievancesSummary: {
    byCategory: Record<string, number>;
    byLanguage: Record<string, number>;
  };
}

export type AppViewMode = "kiosk" | "mobile" | "manager" | "workforce";
export type KioskScreen = "home" | "workforce_live" | "notice_detail" | "shift_roster" | "grievance" | "pay_summary" | "how_to_use" | "qr_scan";
export type ThemeMode = "light" | "dark";

export type WorkerDutyStatus = "working" | "not_working" | "on_break" | "needs_break" | "has_problem";

export interface WorkerProblemAlert {
  id: string;
  workerId: string;
  workerName: string;
  department: string;
  station: string;
  category: "safety_hazard" | "machine_fault" | "physical_fatigue" | "wage_issue" | "medical" | "harassment";
  severity: "low" | "medium" | "high" | "critical";
  title: string;
  description: string;
  reportedAt: string;
  language: SupportedLanguage;
  status: "open" | "acknowledged" | "resolved";
  assignedSupervisor?: string;
  resolutionNote?: string;
}

export interface BreakRequestAlert {
  id: string;
  workerId: string;
  workerName: string;
  department: string;
  station: string;
  breakType: "tea_hydration" | "lunch_rest" | "fatigue_relief" | "medical_rest";
  continuousHours: number;
  requestedAt: string;
  status: "pending" | "approved" | "completed" | "declined";
  durationMins: number;
  approvedAt?: string;
  relieverWorkerName?: string;
}

export interface WorkerMember {
  id: string;
  name: string;
  photoUrl?: string;
  primaryLanguage: SupportedLanguage;
  nativeState: string;
  department: string;
  line: string;
  station: string;
  designation: string;
  contactNumber: string;
  dutyStatus: WorkerDutyStatus;
  shiftType: "morning" | "evening" | "night" | "general" | "off";
  shiftTime: string;
  checkInTime?: string;
  continuousHoursWorked: number;
  activeProblemAlert?: WorkerProblemAlert;
  activeBreakAlert?: BreakRequestAlert;
}
