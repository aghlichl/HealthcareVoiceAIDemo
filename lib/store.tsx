'use client';

import React, { createContext, useContext, useReducer, type Dispatch } from 'react';
import {
  AppState,
  CallerState,
  CallStatus,
  DemoMode,
  EscalationResult,
  PostCallSummary,
  Recommendation,
  SchedulingReasoning,
  TranscriptLine,
} from '@/lib/types';

// ─── Initial States ─────────────────────────────────────────────

export const initialCallerState: CallerState = {
  intent: null,
  patientType: 'unknown',
  isPregnant: null,
  gestationalWeeks: null,
  lmpDate: null,
  isEstablishedOb: false,
  lastAnnualExamDate: null,
  additionalConcerns: [],
  hasAdditionalConcernAffectingVisitType: false,
  requestedTimeframe: null,
  requestedDate: null,
  urgencyLevel: 'routine',
  preferredProviderId: null,
  preferredProviderGender: null,
  preferredCredentialType: null,
  locationPreference: null,
  needsUltrasound: false,
  language: 'English',
  interpreterNeeded: false,
  insuranceMentioned: null,
};

export const initialReasoning: SchedulingReasoning = {
  candidateVisitTypes: [],
  selectedVisitType: null,
  selectionRationale: '',
  missingInfo: [],
  timingRule: null,
  doubleResourceNeeded: false,
  doubleResourceReason: null,
  escalationOverride: false,
};

export const initialEscalation: EscalationResult = {
  urgencyLevel: 'routine',
  redFlagsDetected: [],
  transferRequired: false,
  transferTarget: null,
  explanation: '',
};

export const initialAppState: AppState = {
  mode: 'mock' as DemoMode,
  callStatus: 'idle' as CallStatus,
  currentScenarioId: null,
  transcript: [],
  callerState: initialCallerState,
  reasoning: initialReasoning,
  escalation: initialEscalation,
  recommendations: [],
  postCallSummary: null,
};

// ─── Actions ────────────────────────────────────────────────────

export type AppAction =
  | { type: 'SET_MODE'; mode: DemoMode }
  | { type: 'SELECT_SCENARIO'; scenarioId: string }
  | { type: 'START_CALL' }
  | { type: 'END_CALL' }
  | { type: 'ADD_TRANSCRIPT_LINE'; line: TranscriptLine }
  | { type: 'UPDATE_CALLER_STATE'; patch: Partial<CallerState> }
  | { type: 'UPDATE_REASONING'; patch: Partial<SchedulingReasoning> }
  | { type: 'UPDATE_ESCALATION'; patch: Partial<EscalationResult> }
  | { type: 'SET_RECOMMENDATIONS'; recommendations: Recommendation[] }
  | { type: 'SET_POST_CALL_SUMMARY'; summary: PostCallSummary }
  | { type: 'RESET' };

// ─── Reducer ────────────────────────────────────────────────────

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_MODE':
      return { ...state, mode: action.mode };

    case 'SELECT_SCENARIO':
      return { ...state, currentScenarioId: action.scenarioId };

    case 'START_CALL':
      return {
        ...state,
        callStatus: 'active',
        transcript: [],
        callerState: initialCallerState,
        reasoning: initialReasoning,
        escalation: initialEscalation,
        recommendations: [],
        postCallSummary: null,
      };

    case 'END_CALL':
      return { ...state, callStatus: 'complete' };

    case 'ADD_TRANSCRIPT_LINE':
      return {
        ...state,
        transcript: [...state.transcript, action.line],
      };

    case 'UPDATE_CALLER_STATE':
      return {
        ...state,
        callerState: { ...state.callerState, ...action.patch },
      };

    case 'UPDATE_REASONING':
      return {
        ...state,
        reasoning: { ...state.reasoning, ...action.patch },
      };

    case 'UPDATE_ESCALATION':
      return {
        ...state,
        escalation: { ...state.escalation, ...action.patch },
      };

    case 'SET_RECOMMENDATIONS':
      return { ...state, recommendations: action.recommendations };

    case 'SET_POST_CALL_SUMMARY':
      return { ...state, postCallSummary: action.summary };

    case 'RESET':
      return { ...initialAppState, mode: state.mode };

    default:
      return state;
  }
}

// ─── Context ────────────────────────────────────────────────────

const AppStateContext = createContext<AppState>(initialAppState);
const AppDispatchContext = createContext<Dispatch<AppAction>>(() => {});

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialAppState);

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>
        {children}
      </AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  return useContext(AppStateContext);
}

export function useAppDispatch() {
  return useContext(AppDispatchContext);
}
