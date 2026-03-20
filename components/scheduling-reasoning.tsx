'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useAppState } from '@/lib/store';
import { BrainCircuit, Check, AlertCircle, Clock, Link2 } from 'lucide-react';

export function SchedulingReasoning() {
  const { reasoning, callStatus } = useAppState();

  const isEmpty = callStatus === 'idle';

  return (
    <Card className="h-full relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-slate-50 to-transparent pointer-events-none" />
      <CardHeader className="pb-3 border-b border-slate-200/60">
        <div className="flex items-center gap-2.5">
          <BrainCircuit className="w-4 h-4 text-primary" />
          <CardTitle className="text-sm font-semibold tracking-wide text-slate-800">
            Scheduling Reasoning
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-5 pt-5 relative z-10">
        {isEmpty ? (
          <div className="flex flex-col items-center justify-center opacity-60 py-8">
            <BrainCircuit className="w-8 h-8 text-muted-foreground mb-3 opacity-30" />
            <p className="text-sm text-slate-500 text-center">
              Scheduling decisions will appear here
            </p>
          </div>
        ) : (
          <>
            {/* Selected visit type */}
            {reasoning.selectedVisitType && (
              <div className="animate-fade-slide-in">
                <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">
                  Visit Type Selected
                </p>
                <div className="flex items-center gap-2">
                  <Badge className="bg-primary/10 text-primary border-primary/20 text-sm font-medium px-3 py-1 shadow-sm">
                    {reasoning.selectedVisitType.name}
                  </Badge>
                  <span className="text-xs text-slate-500 font-medium bg-white border border-slate-200 rounded-md px-2 py-0.5 shadow-sm">
                    {reasoning.selectedVisitType.duration} min
                  </span>
                </div>
              </div>
            )}

            {/* Selection rationale */}
            {reasoning.selectionRationale && (
              <div className="animate-fade-slide-in">
                <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-1.5">
                  Reasoning
                </p>
                <p className="text-sm text-slate-700 leading-relaxed bg-white border border-slate-200 p-3 rounded-xl shadow-sm">
                  {reasoning.selectionRationale}
                </p>
              </div>
            )}

            {/* Timing rule */}
            {reasoning.timingRule && (
              <div className="flex items-start gap-3 text-sm animate-fade-slide-in">
                <Clock className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-0.5">
                    Timing Rule
                  </p>
                  <p className="text-sm text-teal-700 font-medium tracking-wide">{reasoning.timingRule}</p>
                </div>
              </div>
            )}

            {/* Double resource */}
            {reasoning.doubleResourceNeeded && (
              <div className="flex items-start gap-3 text-sm animate-fade-slide-in bg-teal-50 border border-teal-200 rounded-xl px-4 py-3">
                <Link2 className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-teal-700 font-semibold mb-0.5">
                    Double Resource Required
                  </p>
                  <p className="text-sm text-teal-800">
                    {reasoning.doubleResourceReason ?? 'Ultrasound + provider appointment needed'}
                  </p>
                </div>
              </div>
            )}

            {/* Escalation override */}
            {reasoning.escalationOverride && (
              <div className="flex items-start gap-3 text-sm animate-fade-slide-in bg-rose-50 border border-rose-200 rounded-xl px-4 py-3">
                <AlertCircle className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-rose-600 font-semibold mb-0.5">
                    Escalation Override
                  </p>
                  <p className="text-sm text-rose-800">
                    Normal scheduling overridden — clinical escalation required
                  </p>
                </div>
              </div>
            )}

            <Separator className="bg-slate-200 my-4" />

            {/* Missing info */}
            {reasoning.missingInfo.length > 0 && (
              <div className="animate-fade-slide-in">
                <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">
                  Still Needed
                </p>
                <div className="space-y-2">
                  {reasoning.missingInfo.map((info, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {info}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Candidate visit types */}
            {reasoning.candidateVisitTypes.length > 1 && (
              <div className="animate-fade-slide-in">
                <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">
                  Candidates Considered
                </p>
                <div className="flex flex-wrap gap-2">
                  {reasoning.candidateVisitTypes.map((v) => (
                    <Badge
                      key={v.id}
                      variant="outline"
                      className={`text-xs px-2.5 py-1 ${
                        v.id === reasoning.selectedVisitType?.id
                          ? 'bg-primary/10 border-primary/20 text-primary shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-500'
                      }`}
                    >
                      {v.id === reasoning.selectedVisitType?.id && (
                        <Check className="w-3 h-3 mr-1.5" />
                      )}
                      {v.name}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
