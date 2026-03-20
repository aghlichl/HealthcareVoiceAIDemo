import { CallerState, EscalationResult, TranscriptLine } from '@/lib/types';
import { RED_FLAGS } from '@/data/escalation-rules';

export function checkEscalation(
  transcript: TranscriptLine[],
  callerState: CallerState
): EscalationResult {
  const patientText = transcript
    .filter((l) => l.speaker === 'patient')
    .map((l) => l.text.toLowerCase())
    .join(' ');

  const detected: string[] = [];

  for (const rule of RED_FLAGS) {
    for (const phrase of rule.phrases) {
      if (patientText.includes(phrase)) {
        detected.push(rule.label);
        break;
      }
    }
  }

  if (detected.length === 0) {
    return {
      urgencyLevel: 'routine',
      redFlagsDetected: [],
      transferRequired: false,
      transferTarget: null,
      explanation: 'No clinical red flags detected.',
    };
  }

  // Pregnant + any red flag → emergent
  if (callerState.isPregnant) {
    return {
      urgencyLevel: 'emergent',
      redFlagsDetected: detected,
      transferRequired: true,
      transferTarget: 'Triage nurse',
      explanation: `Patient is ${callerState.gestationalWeeks ?? '?'} weeks pregnant with ${detected.join(', ').toLowerCase()}. Immediate clinical assessment required.`,
    };
  }

  // Post-op complication
  if (detected.some((d) => d.includes('Post-operative'))) {
    return {
      urgencyLevel: 'urgent',
      redFlagsDetected: detected,
      transferRequired: true,
      transferTarget: 'Triage nurse',
      explanation: `Post-operative complication reported: ${detected.join(', ').toLowerCase()}. Requires clinical triage.`,
    };
  }

  // Non-pregnant but hemorrhage or severe pain
  return {
    urgencyLevel: 'urgent',
    redFlagsDetected: detected,
    transferRequired: true,
    transferTarget: 'Triage nurse',
    explanation: `${detected.join(', ')} reported. Requires clinical assessment before scheduling.`,
  };
}
