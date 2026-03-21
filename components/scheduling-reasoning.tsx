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
    <Card className="h-full relative overflow-hidden glass-panel group shadow-[0_12px_40px_rgba(139,92,246,0.04)]">
      <div className="absolute inset-0 bg-gradient-to-b from-violet-500/5 to-transparent pointer-events-none" />
      <CardHeader className="pb-3 border-b border-white/60 bg-white/30">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-violet-500/10 flex items-center justify-center border border-violet-500/20 shadow-sm">
            <BrainCircuit className="w-4 h-4 text-violet-500" />
          </div>
          <CardTitle className="text-[15px] font-bold tracking-wide text-slate-800">
            Scheduling Reasoning
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-5 pt-5 relative z-10">
        {isEmpty ? (
          <div className="space-y-4 py-2 opacity-80">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
              <span className="text-[10px] uppercase tracking-widest text-violet-600 font-semibold">Evaluating Logic</span>
            </div>
            <div className="space-y-3">
              {[
                { step: 'Determining Visit Type', delay: '0s' },
                { step: 'Applying Timing Rules', delay: '0.2s' },
                { step: 'Checking Escalation Criteria', delay: '0.4s' }
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 bg-white/40 p-3 rounded-xl border border-white/50 animate-fade-slide-in" style={{ animationDelay: item.delay, animationFillMode: 'both' }}>
                  <div className="w-4 h-4 rounded-full border-2 border-slate-200 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-[12px] font-medium text-slate-600">{item.step}</p>
                    <div className="h-1.5 w-1/3 bg-slate-100 rounded-full mt-1.5" />
                  </div>
                </div>
              ))}
            </div>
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
                <p className="text-[13px] text-slate-700 leading-relaxed bg-white/60 border border-white/80 p-3.5 rounded-[16px] shadow-sm backdrop-blur-md">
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
                      className={`text-xs px-3 py-1.5 rounded-full ${
                        v.id === reasoning.selectedVisitType?.id
                          ? 'bg-primary/10 border-primary/20 text-primary shadow-sm'
                          : 'bg-white/50 border-white/60 text-slate-500 backdrop-blur-md shadow-sm'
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
