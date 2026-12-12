export const CONCEPT_IDS = [
  "place-value-decimals",
  "order-of-operations",
  "factors-multiples",
  "equivalent-fractions",
  "add-sub-fractions",
  "mul-div-fractions",
  "decimal-operations",
  "frac-dec-percent",
  "ratios-unit-rates",
  "proportions-percents",
  "area-volume",
  "intro-algebra",
] as const;

export type ConceptId = (typeof CONCEPT_IDS)[number];

export type MasteryStatus =
  | "untested"
  | "in_progress"
  | "mastered"
  | "inferred_mastered"
  | "developing"
  | "root_gap";

export type AvatarMood =
  | "idle"
  | "happy"
  | "listening"
  | "thinking"
  | "speaking"
  | "celebrating"
  | "encouraging";

export type SessionPhase = "welcome" | "in_session" | "complete";

export type TranscriptRole = "ada" | "student" | "note";

export type TranscriptEntry = {
  id: string;
  role: TranscriptRole;
  text: string;
  conceptId?: ConceptId;
};

export type EvidenceOutcome = "correct" | "miss" | "unsure" | "live";

export type Evidence = {
  prompt: string;
  studentAnswer: string;
  outcome: EvidenceOutcome;
  note?: string;
};

export type ConceptRuntime = {
  status: MasteryStatus;
  asked: number;
  evidence: Evidence[];
  notes: string[];
};

export type RootCauseTrace = {
  rootId: ConceptId;
  chain: ConceptId[];
  explanation: string;
};

export type DiagnosticState = {
  phase: SessionPhase;
  currentConceptId: ConceptId | null;
  questionsAsked: number;
  questionLimit: number;
  concepts: Record<ConceptId, ConceptRuntime>;
  transcript: TranscriptEntry[];
  stepDownStack: ConceptId[];
  traces: RootCauseTrace[];
  avatarMood: AvatarMood;
  hintVisible: boolean;
  lastTutorMessage: string;
  speechTick: number;
  turn: number;
};

export type VisualSpec =
  | { kind: "fraction-bars"; bars: { label: string; filled: number; total: number }[] }
  | { kind: "number-line"; min: number; max: number; ticks: number; highlights: number[]; hops?: { from: number; to: number; lane?: number }[] }
  | { kind: "place-value"; places: string[]; rows: { digits: string[]; hot?: number }[] }
  | { kind: "area"; width: number; height: number; depth?: number; label: string }
  | { kind: "balance"; left: string; right: string }
  | { kind: "percent"; filled: number; label: string }
  | { kind: "tape"; rows: { label: string; parts: number; filled: number }[] }
  | { kind: "expression"; text: string };

export type ExpectedAnswer = {
  value: number;
  tolerance?: number;
  unit?: "percent";
  variable?: string;
  fraction?: { numerator: number; denominator: number };
};

export type Question = {
  id: string;
  prompt: string;
  hint: string;
  expected: ExpectedAnswer;
  visual: VisualSpec;
};

export const AVATAR_MOODS: readonly AvatarMood[] = [
  "idle",
  "happy",
  "listening",
  "thinking",
  "speaking",
  "celebrating",
  "encouraging",
];

export const QUESTION_LIMIT = 8;

export const WELCOME_MESSAGE =
  "Hi, I'm Ada. Come sit with me. We'll talk through a few math ideas together, at your pace.";

export function isConceptId(value: unknown): value is ConceptId {
  return typeof value === "string" && (CONCEPT_IDS as readonly string[]).includes(value);
}

export function isAvatarMood(value: unknown): value is AvatarMood {
  return typeof value === "string" && (AVATAR_MOODS as readonly string[]).includes(value);
}

export function isLiveStatus(value: unknown): value is "mastered" | "developing" | "root_gap" {
  return value === "mastered" || value === "developing" || value === "root_gap";
}
