'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useAppState } from '@/lib/store';
import { ClipboardCheck, Calendar, ArrowRight, AlertTriangle } from 'lucide-react';

export function PostCallSummary() {
  const { postCallSummary, callStatus, callerState, reasoning, escalation } = useAppState();

  if (callStatus !== 'complete' || !postCallSummary) {
    return (
      <Card className="h-full relative overflow-hidden glass-panel transition-all duration-700 group shadow-[0_12px_40px_rgba(99,102,241,0.04)]">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent pointer-events-none" />
        <CardHeader className="pb-3 border-b border-white/60 bg-white/30">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
              <ClipboardCheck className="w-4 h-4 text-indigo-500" />
            </div>
            <CardTitle className="text-[15px] font-bold tracking-wide text-slate-800">
              Post-Call Summary
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="pt-4 relative z-10">
          <div className="space-y-6 opacity-80 py-2 animate-pulse">
            <div className="flex items-center justify-between">
              <div className="h-4 w-32 bg-slate-200/50 rounded-md" />
              <div className="h-6 w-24 bg-white/40 rounded-full border border-white/50" />
            </div>
            <div className="h-20 w-full bg-white/40 border border-white/50 rounded-[16px]" />
            <div className="space-y-3">
              <div className="h-2.5 w-24 bg-slate-300/40 rounded-full" />
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="h-[60px] bg-white/30 border border-white/40 rounded-[12px]" />
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const dispositionConfig = {
    booked: {
      label: 'Appointment Booked',
      color: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20 shadow-sm backdrop-blur-sm',
      icon: <Calendar className="w-3.5 h-3.5" />,
    },
    escalated: {
      label: 'Escalated',
      color: 'bg-rose-500/10 text-rose-700 border-rose-500/20 shadow-sm backdrop-blur-sm',
      icon: <AlertTriangle className="w-3.5 h-3.5" />,
    },
    transferred: {
      label: 'Transferred',
      color: 'bg-amber-500/10 text-amber-700 border-amber-500/20 shadow-sm backdrop-blur-sm',
      icon: <ArrowRight className="w-3.5 h-3.5" />,
    },
    incomplete: {
      label: 'Incomplete',
      color: 'bg-slate-500/10 text-slate-600 border-slate-500/20 backdrop-blur-sm',
      icon: <ClipboardCheck className="w-3.5 h-3.5" />,
    },
  };

  const config = dispositionConfig[postCallSummary.disposition];

  // Gather extracted facts from callerState
  const facts: { label: string; value: string }[] = [];
  if (callerState.intent) facts.push({ label: 'Intent', value: callerState.intent.replace(/_/g, ' ') });
  if (callerState.patientType !== 'unknown') facts.push({ label: 'Patient', value: callerState.patientType });
  if (callerState.isPregnant !== null) facts.push({ label: 'Pregnant', value: callerState.isPregnant ? 'Yes' : 'No' });
  if (callerState.gestationalWeeks) facts.push({ label: 'Gestational Age', value: `${callerState.gestationalWeeks} weeks` });
  if (callerState.preferredProviderId) facts.push({ label: 'Provider', value: callerState.preferredProviderId.replace(/-/g, ' ') });
  if (reasoning.selectedVisitType) facts.push({ label: 'Visit Type', value: reasoning.selectedVisitType.name });
  if (callerState.additionalConcerns.length > 0) facts.push({ label: 'Concerns', value: callerState.additionalConcerns.join(', ') });

  return (
    <Card className="h-full relative overflow-hidden animate-fade-slide-in glass-panel group shadow-[0_12px_40px_rgba(99,102,241,0.06)]">
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/10 to-transparent pointer-events-none" />
      <CardHeader className="pb-4 border-b border-white/60 bg-white/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 shadow-sm">
              <ClipboardCheck className="w-5 h-5 text-indigo-600" />
            </div>
            <CardTitle className="text-[15px] font-bold tracking-wide text-slate-800">
              Post-Call Summary
            </CardTitle>
          </div>
          <Badge variant="outline" className={`text-xs px-3 py-1.5 rounded-full uppercase tracking-wider font-semibold ${config.color}`}>
            <span className="mr-1.5 opacity-80">{config.icon}</span>
            {config.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-5 pt-5 relative z-10">
        {/* Summary text */}
        <p className="text-[13px] leading-relaxed text-slate-700 bg-white/60 backdrop-blur-md border border-white/80 p-4 rounded-[16px] shadow-sm">
          {postCallSummary.summary}
        </p>

        {postCallSummary.handoffReason && (
          <div className="text-[13px] bg-rose-500/5 backdrop-blur-md border border-rose-500/20 rounded-[16px] px-4 py-3 text-rose-800 shadow-sm">
            <span className="font-semibold text-rose-600 uppercase tracking-widest text-[10px] block mb-1">
              Handoff Context
            </span>
            {postCallSummary.handoffReason}
          </div>
        )}

        <Separator className="bg-white/40 my-5" />

        {/* Extracted facts */}
        {facts.length > 0 && (
          <div className="animate-fade-slide-in">
            <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-3">
              Extracted Facts
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {facts.map((fact, i) => (
                <div key={i} className="text-sm bg-white/50 backdrop-blur-sm rounded-[12px] p-3 border border-white/60 shadow-sm transition-all hover:bg-white/80">
                  <span className="block text-[10px] uppercase tracking-widest text-slate-500 mb-1">
                    {fact.label}
                  </span>
                  <span className="font-medium capitalize text-slate-800 block truncate text-[13px]">
                    {fact.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
