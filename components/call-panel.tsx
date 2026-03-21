'use client';

import { useRef, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAppState, useAppDispatch } from '@/lib/store';
import { MockVoiceProvider } from '@/lib/voice/mock-provider';
import { Phone, PhoneOff, Mic, Volume2, Heart, User } from 'lucide-react';
import { VoiceStatus } from '@/lib/types';
import { useState } from 'react';

export function CallPanel() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const scrollRef = useRef<HTMLDivElement>(null);
  const providerRef = useRef<MockVoiceProvider | null>(null);
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>('idle');

  // Auto-scroll to bottom when transcript updates
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [state.transcript]);

  const handleStartCall = useCallback(() => {
    if (!state.currentScenarioId) return;

    dispatch({ type: 'START_CALL' });

    const provider = new MockVoiceProvider(dispatch);
    provider.setCallbacks({
      onTranscript: () => { },
      onStatusChange: (status) => setVoiceStatus(status),
      onCallEnd: () => setVoiceStatus('ended'),
    });
    providerRef.current = provider;
    provider.start(state.currentScenarioId);
  }, [state.currentScenarioId, dispatch]);

  const handleEndCall = useCallback(() => {
    providerRef.current?.stop();
    dispatch({ type: 'END_CALL' });
    setVoiceStatus('ended');
  }, [dispatch]);

  const statusConfig: Record<VoiceStatus, { label: string; color: string; icon: React.ReactNode }> = {
    idle: { label: 'Ready', color: 'bg-slate-400', icon: <Phone className="w-3 h-3" /> },
    connecting: { label: 'Connecting...', color: 'bg-amber-500 animate-gentle-pulse', icon: <Phone className="w-3 h-3" /> },
    connected: { label: 'Connected', color: 'bg-emerald-500', icon: <Phone className="w-3 h-3" /> },
    speaking: { label: 'Agent Speaking', color: 'bg-teal-500 animate-gentle-pulse', icon: <Volume2 className="w-3 h-3" /> },
    listening: { label: 'Patient Speaking', color: 'bg-teal-600', icon: <Mic className="w-3 h-3" /> },
    ended: { label: 'Call Ended', color: 'bg-slate-400', icon: <PhoneOff className="w-3 h-3" /> },
  };

  const currentStatus = state.callStatus === 'active' ? statusConfig[voiceStatus] :
    state.callStatus === 'complete' ? statusConfig.ended : statusConfig.idle;

  return (
    <Card className="flex flex-col h-full relative glass-panel overflow-hidden bg-white/70 border-primary/20 shadow-[0_15px_50px_rgba(30,60,110,0.15),inset_0_1px_1px_rgba(255,255,255,0.9)] before:absolute before:inset-0 before:bg-gradient-to-br before:from-[#4776E6]/10 before:to-[#8E54E9]/5 before:pointer-events-none group rounded-[32px]">
      <CardHeader className="relative pb-5 border-b border-primary/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className={`relative w-11 h-11 rounded-full flex items-center justify-center shrink-0 border transition-all duration-500 ${state.callStatus === 'active' ? 'bg-indigo-50 border-indigo-200 shadow-[0_0_20px_rgba(79,70,229,0.3)]' : 'bg-white/80 backdrop-blur-md border border-white/80 shadow-sm'}`}>
              {state.callStatus === 'active' && (
                <>
                  <div className="absolute inset-[-4px] rounded-full border border-indigo-500/30 animate-ping" style={{ animationDuration: '2s' }} />
                  <div className="absolute inset-[-8px] rounded-full border border-indigo-500/10 animate-ping" style={{ animationDuration: '3s' }} />
                  <div className="absolute inset-0 rounded-full bg-indigo-500/20 blur-md animate-pulse" />
                </>
              )}
              <Mic className={`relative z-10 w-5 h-5 ${state.callStatus === 'active' ? 'text-indigo-600' : 'text-slate-500/80'}`} />
            </div>
            <div>
              <CardTitle className="text-[15px] font-bold tracking-wide text-slate-800">
                Live Call Session
              </CardTitle>
              <div className="flex items-center gap-1.5 mt-0.5">
                <div className={`w-1.5 h-1.5 rounded-full ${currentStatus.color}`} />
                <span className="text-[11px] text-muted-foreground uppercase tracking-widest font-medium">
                  {currentStatus.label}
                </span>
              </div>
            </div>
          </div>

          {/* Call controls */}
          <div className="flex gap-2">
            {state.callStatus !== 'active' ? (
              <Button
                onClick={handleStartCall}
                disabled={!state.currentScenarioId}
                className="relative overflow-hidden bg-gradient-to-r from-[#4776E6] to-[#8E54E9] hover:opacity-95 text-white shadow-[0_8px_25px_rgba(71,118,230,0.4)] transition-all min-w-[140px] rounded-full font-bold tracking-wide h-10 hover:-translate-y-0.5"
                size="sm"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-button-sheen" />
                <span className="relative z-10 flex items-center shadow-black/10">
                  <Phone className="w-4 h-4 mr-2" />
                  Start Call
                </span>
              </Button>
            ) : (
              <Button
                onClick={handleEndCall}
                variant="destructive"
                className="min-w-[120px] shadow-sm"
                size="sm"
              >
                <PhoneOff className="w-4 h-4 mr-2" />
                End Call
              </Button>
            )}
          </div>
        </div>

        {/* Selected scenario hint */}
        {state.currentScenarioId && state.callStatus === 'idle' && (
          <div className="mx-5 mt-5 text-[13px] text-indigo-800/80 bg-indigo-50/50 backdrop-blur-md border border-indigo-100/60 rounded-xl px-4 py-3 flex items-center gap-2.5 shadow-sm animate-fade-slide-in">
            {(() => {
              const s = findScenario(state.currentScenarioId);
              return s ? <div className="flex items-center gap-2 w-full"><span className="p-1 bg-white rounded-md shadow-sm">{s.icon}</span> <span className="opacity-80">Ready to initiate:</span> <strong className="text-indigo-900 font-semibold">{s.name}</strong></div> : '';
            })()}
          </div>
        )}
      </CardHeader>

      <CardContent className="relative flex-1 min-h-[400px] lg:min-h-0 p-0">
        <div className="absolute inset-0 overflow-y-auto px-5 py-5 transcript-scroll scroll-smooth" ref={scrollRef}>
          {state.transcript.length === 0 && state.callStatus === 'idle' && (
            <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-slate-500 space-y-5">
              <div className="relative">
                <div className="absolute inset-0 rounded-full border-2 border-indigo-200 animate-ping" style={{ animationDuration: '3s' }} />
                <div className="w-20 h-20 rounded-full bg-white/80 backdrop-blur-xl border border-white shadow-[0_8px_30px_rgba(79,70,229,0.15)] flex items-center justify-center relative z-10">
                  <Volume2 className="w-8 h-8 text-indigo-400" />
                </div>
              </div>
              <div className="text-center space-y-1">
                <p className="text-[15px] font-bold tracking-wide text-slate-800">System Ready</p>
                <p className="text-[13px] tracking-wide text-slate-500 max-w-[200px]">
                  Select a scenario and click Start Call to begin.
                </p>
              </div>
            </div>
          )}
          <div className="space-y-6">
            {state.transcript.map((line, i) => {
              const isAgent = line.speaker === 'agent';
              return (
                <div
                  key={i}
                  className={`flex gap-3 animate-fade-slide-in ${isAgent ? '' : 'flex-row-reverse'
                    }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border shadow-sm ${isAgent
                    ? 'bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-200 text-indigo-600'
                    : 'bg-white border-slate-200 text-slate-500'
                    }`}>
                    {isAgent ? <Heart className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>

                  <div className={`max-w-[85%] rounded-[24px] px-4 py-3.5 text-[14px] leading-relaxed shadow-sm backdrop-blur-md ${isAgent
                    ? 'bg-white border border-white/50 text-slate-800 rounded-tl-sm shadow-[0_4px_15px_rgba(0,0,0,0.05)]'
                    : 'bg-red-100/70 border border-indigo-200/60 text-indigo-950 rounded-tr-sm shadow-[0_4px_15px_rgba(79,70,229,0.08)]'
                    }`}>
                    {line.text}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function findScenario(id: string) {
  const { SCENARIOS } = require('@/data/scenarios');
  return SCENARIOS.find((s: { id: string }) => s.id === id) ?? null;
}
