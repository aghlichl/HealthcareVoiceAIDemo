import { VoiceProvider, VoiceProviderCallbacks } from './adapter';

/**
 * Vapi live voice provider — thin wrapper around @vapi-ai/web SDK.
 * 
 * Requires NEXT_PUBLIC_VAPI_PUBLIC_KEY and NEXT_PUBLIC_VAPI_ASSISTANT_ID
 * environment variables. Falls back gracefully if unavailable.
 */
export class VapiVoiceProvider implements VoiceProvider {
  private callbacks: VoiceProviderCallbacks | null = null;
  private publicKey: string;

  constructor(publicKey: string) {
    this.publicKey = publicKey;
  }

  setCallbacks(callbacks: VoiceProviderCallbacks): void {
    this.callbacks = callbacks;
  }

  async start(): Promise<void> {
    // Placeholder for Vapi Web SDK integration
    // In production:
    // 1. Import Vapi from @vapi-ai/web
    // 2. Initialize with this.publicKey
    // 3. Start call with assistant ID from env
    // 4. Map Vapi events to adapter callbacks
    console.warn('Vapi live mode not fully implemented — use mock mode for demo');
    this.callbacks?.onStatusChange('ended');
  }

  async stop(): Promise<void> {
    this.callbacks?.onStatusChange('ended');
  }
}

/**
 * Factory function — creates the appropriate voice provider based on mode.
 */
export function isVapiAvailable(): boolean {
  return !!(
    typeof window !== 'undefined' &&
    process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY
  );
}
