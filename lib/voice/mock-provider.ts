import { VoiceProvider, VoiceProviderCallbacks } from './adapter';
import { SCENARIOS } from '@/data/scenarios';
import { AppAction } from '@/lib/store';
import { ScenarioScript, TranscriptLine } from '@/lib/types';
import { Dispatch } from 'react';

export class MockVoiceProvider implements VoiceProvider {
  private callbacks: VoiceProviderCallbacks | null = null;
  private timers: ReturnType<typeof setTimeout>[] = [];
  private dispatch: Dispatch<AppAction>;

  constructor(dispatch: Dispatch<AppAction>) {
    this.dispatch = dispatch;
  }

  setCallbacks(callbacks: VoiceProviderCallbacks): void {
    this.callbacks = callbacks;
  }

  async start(scenarioId?: string): Promise<void> {
    if (!scenarioId) return;

    const scenario = SCENARIOS.find((s) => s.id === scenarioId);
    if (!scenario) return;

    this.callbacks?.onStatusChange('connected');

    let cumulativeDelay = 1000; // Initial connection pause

    scenario.transcript.forEach((line, index) => {
      const timer = setTimeout(() => {
        // Send transcript line
        const transcriptLine: TranscriptLine = {
          speaker: line.speaker,
          text: line.text,
          timestamp: Date.now(),
        };
        this.callbacks?.onTranscript(transcriptLine);
        this.dispatch({ type: 'ADD_TRANSCRIPT_LINE', line: transcriptLine });

        // Update status
        this.callbacks?.onStatusChange(
          line.speaker === 'agent' ? 'speaking' : 'listening'
        );

        // Apply state updates linked to this line index
        this.applyStateUpdates(scenario, index);

        // If this is the last line, end the call after a brief pause
        if (index === scenario.transcript.length - 1) {
          const endTimer = setTimeout(() => {
            this.buildPostCallSummary(scenario);
            this.dispatch({ type: 'END_CALL' });
            this.callbacks?.onStatusChange('ended');
            this.callbacks?.onCallEnd();
          }, 2000);
          this.timers.push(endTimer);
        }
      }, cumulativeDelay);

      this.timers.push(timer);

      // Add delay for the NEXT line to simulate real-time reading/speaking
      // ~350ms per word (~170 WPM) + 800ms natural conversational pause
      const wordCount = line.text.split(/\s+/).length;
      cumulativeDelay += (wordCount * 350) + 800;
    });
  }

  async stop(): Promise<void> {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    this.callbacks?.onStatusChange('ended');
  }

  private applyStateUpdates(scenario: ScenarioScript, lineIndex: number): void {
    const updates = scenario.stateUpdates.filter(
      (u) => u.atLineIndex === lineIndex
    );

    for (const update of updates) {
      if (update.callerStatePatch && Object.keys(update.callerStatePatch).length > 0) {
        this.dispatch({
          type: 'UPDATE_CALLER_STATE',
          patch: update.callerStatePatch,
        });
      }
      if (update.reasoningPatch && Object.keys(update.reasoningPatch).length > 0) {
        this.dispatch({
          type: 'UPDATE_REASONING',
          patch: update.reasoningPatch,
        });
      }
      if (update.escalationPatch && Object.keys(update.escalationPatch).length > 0) {
        this.dispatch({
          type: 'UPDATE_ESCALATION',
          patch: update.escalationPatch,
        });
      }
      if (update.recommendations) {
        this.dispatch({
          type: 'SET_RECOMMENDATIONS',
          recommendations: update.recommendations,
        });
      }
    }
  }

  private buildPostCallSummary(scenario: ScenarioScript): void {
    // Determine disposition from final state
    const lastUpdate = scenario.stateUpdates[scenario.stateUpdates.length - 1];
    const hasEscalation = lastUpdate?.escalationPatch?.transferRequired;
    const isBilling = lastUpdate?.callerStatePatch?.intent === 'billing';

    let disposition: 'booked' | 'escalated' | 'transferred' | 'incomplete' = 'booked';
    let summary = '';
    let handoffReason: string | null = null;

    if (hasEscalation) {
      disposition = 'escalated';
      summary = `Patient escalated to ${lastUpdate.escalationPatch?.transferTarget ?? 'triage'}. ${lastUpdate.escalationPatch?.explanation ?? ''}`;
      handoffReason = lastUpdate.escalationPatch?.explanation ?? null;
    } else if (isBilling || lastUpdate?.callerStatePatch?.intent === 'nurse' || lastUpdate?.callerStatePatch?.intent === 'refill') {
      disposition = 'transferred';
      summary = `Non-scheduling request. Patient transferred to ${lastUpdate?.callerStatePatch?.intent ?? 'department'}.`;
      handoffReason = `Patient requested ${lastUpdate?.callerStatePatch?.intent ?? 'non-scheduling'} assistance.`;
    } else {
      summary = `Appointment scheduling completed for ${scenario.name.toLowerCase()}.`;
    }

    this.dispatch({
      type: 'SET_POST_CALL_SUMMARY',
      summary: {
        summary,
        disposition,
        bookedAppointment: null,
        extractedFacts: {},
        handoffReason,
      },
    });
  }
}
