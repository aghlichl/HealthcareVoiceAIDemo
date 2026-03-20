// ─── Enums & Literals ────────────────────────────────────────────

export type PatientType = 'new' | 'established' | 'unknown';
export type UrgencyLevel = 'routine' | 'urgent' | 'emergent';
export type CallStatus = 'idle' | 'active' | 'complete';
export type DemoMode = 'mock' | 'live';
export type ProviderCredential = 'MD' | 'DO' | 'NP' | 'CNM';

export type RequestedTimeframe =
  | 'same_day'
  | 'this_week'
  | 'next_available'
  | 'specific_date';

// ─── Caller State (extracted progressively during call) ─────────

export interface CallerState {
  // Core identity
  intent: string | null;
  patientType: PatientType;

  // Pregnancy / OB
  isPregnant: boolean | null;
  gestationalWeeks: number | null;
  lmpDate: string | null;
  isEstablishedOb: boolean;

  // Scheduling-relevant history
  lastAnnualExamDate: string | null;
  additionalConcerns: string[];
  hasAdditionalConcernAffectingVisitType: boolean;

  // Timeframe & urgency
  requestedTimeframe: RequestedTimeframe | null;
  requestedDate: string | null;
  urgencyLevel: UrgencyLevel;

  // Provider / location preferences
  preferredProviderId: string | null;
  preferredProviderGender: 'male' | 'female' | null;
  preferredCredentialType: ProviderCredential | null;
  locationPreference: string | null;

  // Resource flags
  needsUltrasound: boolean;

  // Other
  language: string;
  interpreterNeeded: boolean;
  insuranceMentioned: string | null;
}

// ─── Domain entities ────────────────────────────────────────────

export interface Provider {
  id: string;
  name: string;
  credentials: ProviderCredential;
  gender: 'male' | 'female';
  specialties: string[];
  locationIds: string[];
  allowsSameDayScheduling: boolean;
}

export interface Location {
  id: string;
  name: string;
  address: string;
  hasUltrasound: boolean;
}

export interface VisitType {
  id: string;
  name: string;
  duration: number;
  requiresProvider: boolean;
  requiresUltrasound: boolean;
  category: 'gyn' | 'ob' | 'procedure' | 'admin';
}

export interface AppointmentSlot {
  id: string;
  providerId: string;
  locationId: string;
  visitTypeIds: string[];
  dateTime: string;
  available: boolean;
}

// ─── Recommendations ────────────────────────────────────────────

export interface SingleRecommendation {
  type: 'single';
  slot: AppointmentSlot;
  provider: Provider;
  location: Location;
  visitType: VisitType;
  rationale: string;
}

export interface LinkedRecommendation {
  type: 'linked';
  ultrasoundSlot: AppointmentSlot;
  providerSlot: AppointmentSlot;
  ultrasoundLocation: Location;
  provider: Provider;
  location: Location;
  visitType: VisitType;
  gapMinutes: number;
  rationale: string;
}

export type Recommendation = SingleRecommendation | LinkedRecommendation;

// ─── Escalation ─────────────────────────────────────────────────

export interface EscalationResult {
  urgencyLevel: UrgencyLevel;
  redFlagsDetected: string[];
  transferRequired: boolean;
  transferTarget: string | null;
  explanation: string;
}

// ─── Scheduling Reasoning ───────────────────────────────────────

export interface SchedulingReasoning {
  candidateVisitTypes: VisitType[];
  selectedVisitType: VisitType | null;
  selectionRationale: string;
  missingInfo: string[];
  timingRule: string | null;
  doubleResourceNeeded: boolean;
  doubleResourceReason: string | null;
  escalationOverride: boolean;
}

// ─── Scenario Scripts ───────────────────────────────────────────

export interface ScenarioLine {
  speaker: 'agent' | 'patient';
  text: string;
  delayMs: number;
}

export interface ScenarioStateUpdate {
  atLineIndex: number;
  callerStatePatch: Partial<CallerState>;
  reasoningPatch?: Partial<SchedulingReasoning>;
  escalationPatch?: Partial<EscalationResult>;
  recommendations?: Recommendation[];
}

export interface ScenarioScript {
  id: string;
  name: string;
  description: string;
  icon: string;
  transcript: ScenarioLine[];
  stateUpdates: ScenarioStateUpdate[];
}

// ─── Transcript ─────────────────────────────────────────────────

export interface TranscriptLine {
  speaker: 'agent' | 'patient';
  text: string;
  timestamp: number;
}

// ─── Post-Call Summary ──────────────────────────────────────────

export interface PostCallSummary {
  summary: string;
  disposition: 'booked' | 'escalated' | 'transferred' | 'incomplete';
  bookedAppointment: Recommendation | null;
  extractedFacts: Record<string, string>;
  handoffReason: string | null;
}

// ─── App State ──────────────────────────────────────────────────

export interface AppState {
  mode: DemoMode;
  callStatus: CallStatus;
  currentScenarioId: string | null;
  transcript: TranscriptLine[];
  callerState: CallerState;
  reasoning: SchedulingReasoning;
  escalation: EscalationResult;
  recommendations: Recommendation[];
  postCallSummary: PostCallSummary | null;
}

// ─── Red Flags ──────────────────────────────────────────────────

export interface RedFlagRule {
  phrases: string[];
  category: string;
  label: string;
}

// ─── Voice Provider ─────────────────────────────────────────────

export type VoiceStatus = 'idle' | 'connecting' | 'connected' | 'speaking' | 'listening' | 'ended';
