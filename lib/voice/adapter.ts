import { TranscriptLine, VoiceStatus } from '@/lib/types';

export interface VoiceProviderCallbacks {
  onTranscript: (line: TranscriptLine) => void;
  onStatusChange: (status: VoiceStatus) => void;
  onCallEnd: () => void;
  // Optional error channel so the UI can surface failures cleanly in live mode.
  onError?: (message: string) => void;
}

export interface VoiceProvider {
  start(scenarioId?: string): Promise<void>;
  stop(): Promise<void>;
  setCallbacks(callbacks: VoiceProviderCallbacks): void;
}
