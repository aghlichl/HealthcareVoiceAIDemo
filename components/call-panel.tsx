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
      onTranscript: () => {},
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
    <Card className="flex flex-col h-full relative border-primary/20 shadow-[0_0_60px_-15px_rgba(60,130,250,0.1)] bg-white/60 overflow-hidden before:absolute before:inset-0 before:bg-gradient-to-br before:from-primary/5 before:to-transparent before:pointer-events-none">
      <CardHeader className="relative pb-4 border-b border-slate-200/50">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
              <Mic className={`w-5 h-5 ${state.callStatus === 'active' ? 'text-primary animate-pulse-glow' : 'text-primary/60'}`} />
            </div>
            <div>
              <CardTitle className="text-sm font-semibold text-slate-800">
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
                className="bg-primary hover:bg-primary/90 text-white shadow-md transition-all min-w-[120px]"
                size="sm"
              >
                <Phone className="w-4 h-4 mr-2" />
                Start Call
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
          <div className="mt-4 text-xs text-muted-foreground bg-slate-50 border border-slate-100 rounded-lg px-3 py-2.5 flex items-center gap-2">
            {(() => {
              const s = findScenario(state.currentScenarioId);
              return s ? <>{s.icon} <span className="opacity-80">Ready for:</span> <strong className="text-slate-700 font-medium">{s.name}</strong></> : '';
            })()}
          </div>
        )}
      </CardHeader>

      <CardContent className="relative flex-1 min-h-[400px] lg:min-h-0 p-0">
        <div className="absolute inset-0 overflow-y-auto px-5 py-5 transcript-scroll scroll-smooth" ref={scrollRef}>
          {state.transcript.length === 0 && state.callStatus === 'idle' && (
            <div className="flex flex-col items-center justify-center h-48 text-muted-foreground/60 space-y-4">
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
                <Volume2 className="w-6 h-6 text-slate-400" />
              </div>
              <p className="text-sm">Select a scenario and start a call</p>
            </div>
          )}
          <div className="space-y-6">
            {state.transcript.map((line, i) => {
              const isAgent = line.speaker === 'agent';
              return (
                <div
                  key={i}
                  className={`flex gap-3 animate-fade-slide-in ${
                    isAgent ? '' : 'flex-row-reverse'
                  }`}
                >
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border mt-0.5 ${
                    isAgent 
                      ? 'bg-primary/10 border-primary/20 text-primary' 
                      : 'bg-slate-100 border-slate-200 text-slate-500'
                  }`}>
                    {isAgent ? <Heart className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                  </div>
                  
                  <div className={`max-w-[85%] rounded-2xl p-3.5 text-sm leading-relaxed shadow-sm ${
                    isAgent
                      ? 'bg-white border border-slate-200 text-slate-800 rounded-tl-sm'
                      : 'bg-primary/5 border border-primary/10 text-slate-800 rounded-tr-sm'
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
