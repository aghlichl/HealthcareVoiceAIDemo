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
      <Card className="h-full relative overflow-hidden transition-all duration-700">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-50 to-transparent pointer-events-none" />
        <CardHeader className="pb-3 border-b border-slate-200/60">
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="w-4 h-4 text-primary" />
            <CardTitle className="text-sm font-semibold tracking-wide text-slate-800">
              Post-Call Summary
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="pt-4 relative z-10">
          <div className="flex flex-col items-center justify-center opacity-60 py-8">
            <ClipboardCheck className="w-8 h-8 text-muted-foreground mb-3 opacity-30" />
            <p className="text-sm text-slate-500 text-center">
              Summary will appear after call ends
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const dispositionConfig = {
    booked: {
      label: 'Appointment Booked',
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-sm',
      icon: <Calendar className="w-3.5 h-3.5" />,
    },
    escalated: {
      label: 'Escalated',
      color: 'bg-rose-50 text-rose-700 border-rose-200 shadow-sm',
      icon: <AlertTriangle className="w-3.5 h-3.5" />,
    },
    transferred: {
      label: 'Transferred',
      color: 'bg-amber-50 text-amber-700 border-amber-200 shadow-sm',
      icon: <ArrowRight className="w-3.5 h-3.5" />,
    },
    incomplete: {
      label: 'Incomplete',
      color: 'bg-slate-100 text-slate-600 border-slate-200',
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
    <Card className="h-full relative overflow-hidden animate-fade-slide-in border-primary/20 shadow-[0_4px_30px_rgba(60,130,250,0.08)] bg-white">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/[0.03] to-transparent pointer-events-none" />
      <CardHeader className="pb-4 border-b border-primary/10 bg-primary/[0.02]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="w-5 h-5 text-primary" />
            <CardTitle className="text-sm font-semibold tracking-wide text-slate-800">
              Post-Call Summary
            </CardTitle>
          </div>
          <Badge variant="outline" className={`text-xs px-2.5 py-1 uppercase tracking-wider font-semibold ${config.color}`}>
            <span className="mr-1.5 opacity-80">{config.icon}</span>
            {config.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-5 pt-5 relative z-10">
        {/* Summary text */}
        <p className="text-sm leading-relaxed text-slate-700 bg-slate-50/80 border border-slate-100 p-4 rounded-xl shadow-sm">
          {postCallSummary.summary}
        </p>

        {postCallSummary.handoffReason && (
          <div className="text-sm bg-rose-50 border border-rose-100 rounded-xl px-4 py-3 text-rose-800 shadow-sm">
            <span className="font-semibold text-rose-600 uppercase tracking-widest text-[10px] block mb-1">
              Handoff Context
            </span>
            {postCallSummary.handoffReason}
          </div>
        )}

        <Separator className="bg-slate-200 my-5" />

        {/* Extracted facts */}
        {facts.length > 0 && (
          <div>
            <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-3">
              Extracted Facts
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-4">
              {facts.map((fact, i) => (
                <div key={i} className="text-sm bg-slate-50 rounded-lg p-2.5 border border-slate-100 shadow-sm">
                  <span className="block text-[10px] uppercase tracking-widest text-slate-500 mb-1">
                    {fact.label}
                  </span>
                  <span className="font-medium capitalize text-slate-800 block truncate">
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
