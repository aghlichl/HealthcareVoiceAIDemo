import { VoiceProvider, VoiceProviderCallbacks } from './adapter';
import {
  initialCallerState,
  type AppAction,
} from '@/lib/store';
import type { Dispatch } from 'react';
import type {
  CallerState,
  EscalationResult,
  Recommendation,
  TranscriptLine,
  VoiceStatus,
} from '@/lib/types';
import { resolveVisitType, recommendSlots } from '@/lib/engine/scheduling';
import { checkEscalation } from '@/lib/engine/escalation';

type VapiInstance = {
  on: (event: string, cb: (...args: unknown[]) => void) => void;
  start: (assistantId: string) => void;
  stop: () => void;
};

type VapiSDK = {
  new (publicKey: string): VapiInstance;
};

/**
 * Vapi live voice provider — thin wrapper around @vapi-ai/web SDK.
 * 
 * Requires NEXT_PUBLIC_VAPI_PUBLIC_KEY and NEXT_PUBLIC_VAPI_ASSISTANT_ID
 * environment variables. Falls back gracefully if unavailable.
 */
export class VapiVoiceProvider implements VoiceProvider {
  private callbacks: VoiceProviderCallbacks | null = null;
  private vapi: VapiInstance | null = null;
  private manualStop = false;
  private structuredOutputApplied = false;
  private transcriptLines: TranscriptLine[] = [];

  private publicKey: string;
  private assistantId: string;
  private dispatch: Dispatch<AppAction>;

  // We keep this provider "headless" (no React) and just stream events into callbacks + store.
  constructor(dispatch: Dispatch<AppAction>, publicKey: string, assistantId: string) {
    this.dispatch = dispatch;
    this.publicKey = publicKey;
    this.assistantId = assistantId;
  }

  setCallbacks(callbacks: VoiceProviderCallbacks): void {
    this.callbacks = callbacks;
  }

  async start(): Promise<void> {
    this.manualStop = false;
    this.structuredOutputApplied = false;
    this.transcriptLines = [];

    if (!this.publicKey || !this.assistantId) {
      const msg = 'Vapi is not configured. Set NEXT_PUBLIC_VAPI_PUBLIC_KEY and NEXT_PUBLIC_VAPI_ASSISTANT_ID.';
      this.callbacks?.onError?.(msg);
      throw new Error(msg);
    }

    // Lazy-load the SDK to avoid accidental SSR evaluation.
    const mod = await import('@vapi-ai/web');
    const Vapi = (mod?.default ?? mod) as unknown as VapiSDK;

    // Create fresh instance per start.
    try {
      this.vapi?.stop?.();
    } catch {
      // Ignore stop errors when re-starting.
    }

    this.vapi = new Vapi(this.publicKey);

    const setStatus = (status: VoiceStatus) => this.callbacks?.onStatusChange(status);
    setStatus('connecting');

    this.vapi.on('call-start', () => {
      if (this.manualStop) return;
      setStatus('connected');
    });

    // Vapi "speech-start/end" reflect agent speech activity in the web SDK.
    this.vapi.on('speech-start', () => {
      if (this.manualStop) return;
      setStatus('speaking');
    });

    this.vapi.on('speech-end', () => {
      if (this.manualStop) return;
      setStatus('listening');
    });

    this.vapi.on('call-end', () => {
      setStatus('ended');
      this.callbacks?.onCallEnd();

      // If the user clicked End Call, the CallPanel already updates app state + summary.
      if (this.manualStop) return;

      // If we already applied a structured extraction, don't overwrite it.
      if (this.structuredOutputApplied) {
        this.dispatch({ type: 'END_CALL' });
        return;
      }

      // Minimal post-call summary so the dashboard doesn't get stuck in skeleton.
      this.dispatch({
        type: 'SET_POST_CALL_SUMMARY',
        summary: {
          summary: 'Live Vapi call ended.',
          disposition: 'incomplete',
          bookedAppointment: null,
          extractedFacts: {},
          handoffReason: null,
        },
      });
      this.dispatch({ type: 'END_CALL' });
    });

    this.vapi.on('message', (message: unknown) => {
      if (this.manualStop) return;

      this.tryApplyStructuredOutputFromMessage(message);
      if (typeof message !== 'object' || message === null || !('type' in message)) return;

      const typed = message as {
        type?: unknown;
        role?: unknown;
        transcript?: unknown;
        transcriptType?: unknown;
      };

      const msgType = typed.type;
      const transcriptType = typed.transcriptType;

      // Vapi streams partial transcripts word-by-word.
      // We only append final transcript chunks to avoid duplicates.
      const isTranscriptFinal =
        msgType === "transcript[transcriptType='final']" || transcriptType === 'final';

      if (!isTranscriptFinal) return;

      const role = typed.role;
      const transcript = typed.transcript;
      const text = typeof transcript === 'string' ? transcript : null;
      if (!text) return;

      const speaker: TranscriptLine['speaker'] =
        role === 'assistant' ? 'agent' : role === 'user' ? 'patient' : 'patient';

      const line: TranscriptLine = {
        speaker,
        text: String(text),
        timestamp: Date.now(),
      };

      this.transcriptLines.push(line);

      // Keep the existing deterministic transcript panel by emitting the same action type.
      this.dispatch({ type: 'ADD_TRANSCRIPT_LINE', line });
      this.callbacks?.onTranscript(line);
    });

    this.vapi.on('error', (e: unknown) => {
      const msg =
        typeof e === 'object' && e !== null && 'message' in e
          ? String((e as { message?: unknown }).message ?? e)
          : String(e);
      this.callbacks?.onError?.(msg);
      setStatus('ended');
      this.callbacks?.onCallEnd();

      if (this.manualStop) return;

      this.dispatch({
        type: 'SET_POST_CALL_SUMMARY',
        summary: {
          summary: 'Live Vapi call failed.',
          disposition: 'incomplete',
          bookedAppointment: null,
          extractedFacts: {},
          handoffReason: null,
        },
      });
      this.dispatch({ type: 'END_CALL' });
    });

    // Start the call. (Call lifecycle is streamed through the listeners above.)
    this.vapi.start(this.assistantId);
  }

  async stop(): Promise<void> {
    this.manualStop = true;
    try {
      this.vapi?.stop?.();
    } catch {
      // Ignore stop errors.
    }
    this.callbacks?.onStatusChange('ended');
    this.callbacks?.onCallEnd();
  }

  private tryApplyStructuredOutputFromMessage(message: unknown): void {
    if (this.structuredOutputApplied) return;
    if (!isRecord(message)) return;

    const maybeCall = isRecord(message.call) ? message.call : null;
    const maybeArtifact = maybeCall && isRecord(maybeCall.artifact) ? maybeCall.artifact : null;
    const maybeOutputs = maybeArtifact?.structuredOutputs;
    if (!isRecord(maybeOutputs)) return;

    const extraction = extractPostCallExtract(maybeOutputs);
    if (!extraction) return;

    const callerPatch = normalizeCallerPatch(extraction.callerStatePatch);
    const escalationPatch = extraction.escalationPatch;
    const nextCallerState: CallerState = {
      ...initialCallerState,
      ...callerPatch,
    };

    const reasoning = resolveVisitType(nextCallerState);
    const recommendations: Recommendation[] = recommendSlots(
      nextCallerState,
      reasoning.selectedVisitType
    );
    const escalation: EscalationResult =
      escalationPatch && Object.keys(escalationPatch).length > 0
        ? { urgencyLevel: 'routine', redFlagsDetected: [], transferRequired: false, transferTarget: null, explanation: '', ...escalationPatch }
        : checkEscalation(this.transcriptLines, nextCallerState);

    this.dispatch({ type: 'UPDATE_CALLER_STATE', patch: callerPatch });
    this.dispatch({ type: 'UPDATE_REASONING', patch: reasoning });
    this.dispatch({ type: 'UPDATE_ESCALATION', patch: escalation });
    this.dispatch({ type: 'SET_RECOMMENDATIONS', recommendations });

    this.dispatch({
      type: 'SET_POST_CALL_SUMMARY',
      summary: buildPostCallSummary(nextCallerState, escalation, recommendations),
    });

    this.structuredOutputApplied = true;
  }
}

/**
 * Factory function — creates the appropriate voice provider based on mode.
 */
export function isVapiAvailable(): boolean {
  return !!(process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY && process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID);
}

export function getVapiConfig(): { publicKey: string; assistantId: string } {
  return {
    publicKey: process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY ?? '',
    assistantId: process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID ?? '',
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

type PostCallExtractPayload = {
  callerStatePatch: Partial<CallerState>;
  escalationPatch?: Partial<EscalationResult>;
};

function extractPostCallExtract(structuredOutputs: Record<string, unknown>): PostCallExtractPayload | null {
  for (const output of Object.values(structuredOutputs)) {
    if (!isRecord(output)) continue;
    const result = output.result;
    if (!isRecord(result)) continue;

    const raw = result.Post_Call_Extract;
    if (typeof raw === 'string') {
      try {
        const parsed = JSON.parse(raw) as unknown;
        if (isRecord(parsed) && isRecord(parsed.callerStatePatch)) {
          return {
            callerStatePatch: parsed.callerStatePatch as Partial<CallerState>,
            escalationPatch: isRecord(parsed.escalationPatch)
              ? (parsed.escalationPatch as Partial<EscalationResult>)
              : undefined,
          };
        }
      } catch {
        return null;
      }
    }

    if (isRecord(raw) && isRecord(raw.callerStatePatch)) {
      return {
        callerStatePatch: raw.callerStatePatch as Partial<CallerState>,
        escalationPatch: isRecord(raw.escalationPatch)
          ? (raw.escalationPatch as Partial<EscalationResult>)
          : undefined,
      };
    }
  }

  return null;
}

function normalizeCallerPatch(patch: Partial<CallerState>): Partial<CallerState> {
  const normalized: Partial<CallerState> = { ...patch };

  if (typeof patch.locationPreference === 'string') {
    const raw = patch.locationPreference.toLowerCase();
    if (raw.includes('jacksonville') || raw.includes('main')) {
      normalized.locationPreference = 'main-office';
    } else if (raw.includes('fort walton') || raw.includes('westside') || raw.includes('satellite')) {
      normalized.locationPreference = 'satellite';
    }
  }

  return normalized;
}

function buildPostCallSummary(
  callerState: CallerState,
  escalation: EscalationResult,
  recommendations: Recommendation[]
): {
  summary: string;
  disposition: 'booked' | 'escalated' | 'transferred' | 'incomplete';
  bookedAppointment: Recommendation | null;
  extractedFacts: Record<string, string>;
  handoffReason: string | null;
} {
  if (escalation.transferRequired) {
    return {
      summary:
        escalation.explanation ||
        `Patient escalated to ${escalation.transferTarget ?? 'triage nurse'}.`,
      disposition: 'escalated',
      bookedAppointment: null,
      extractedFacts: {},
      handoffReason: escalation.explanation || null,
    };
  }

  if (callerState.intent && ['billing', 'refill', 'nurse', 'transfer'].includes(callerState.intent)) {
    return {
      summary: `Non-scheduling request detected (${callerState.intent}).`,
      disposition: 'transferred',
      bookedAppointment: null,
      extractedFacts: {},
      handoffReason: `Patient requested ${callerState.intent} support.`,
    };
  }

  if (recommendations.length > 0) {
    return {
      summary: 'Scheduling workflow completed and appointment options were generated.',
      disposition: 'booked',
      bookedAppointment: recommendations[0] ?? null,
      extractedFacts: {},
      handoffReason: null,
    };
  }

  return {
    summary: 'Call completed, but no appointment recommendation could be generated.',
    disposition: 'incomplete',
    bookedAppointment: null,
    extractedFacts: {},
    handoffReason: null,
  };
}
