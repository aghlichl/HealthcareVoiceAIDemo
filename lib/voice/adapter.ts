import { TranscriptLine, VoiceStatus } from '@/lib/types';

export interface VoiceProviderCallbacks {
  onTranscript: (line: TranscriptLine) => void;
  onStatusChange: (status: VoiceStatus) => void;
  onCallEnd: () => void;
}

export interface VoiceProvider {
  start(scenarioId?: string): Promise<void>;
  stop(): Promise<void>;
  setCallbacks(callbacks: VoiceProviderCallbacks): void;
}
