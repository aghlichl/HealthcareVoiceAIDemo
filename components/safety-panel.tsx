'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAppState } from '@/lib/store';
import { ShieldAlert, ShieldCheck, ArrowRightCircle } from 'lucide-react';

export function SafetyPanel() {
  const { escalation, callStatus } = useAppState();

  const isEmpty = callStatus === 'idle';

  const urgencyConfig = {
    routine: {
      icon: <ShieldCheck className="w-4 h-4 text-emerald-600" />,
      badge: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20',
      bg: 'bg-gradient-to-b from-white/40',
    },
    urgent: {
      icon: <ShieldAlert className="w-4 h-4 text-amber-500" />,
      badge: 'bg-amber-500/10 text-amber-700 border-amber-500/20',
      bg: 'bg-amber-500/5 shadow-[inset_0_0_40px_rgba(245,158,11,0.05)] border-amber-500/20',
    },
    emergent: {
      icon: <ShieldAlert className="w-4 h-4 text-rose-600 animate-pulse" />,
      badge: 'bg-rose-500/10 text-rose-700 border-rose-500/20 shadow-sm',
      bg: 'bg-rose-500/5 shadow-[inset_0_0_40px_rgba(244,63,94,0.08)] border-rose-500/20',
    },
  };

  const config = urgencyConfig[escalation.urgencyLevel];

  return (
    <Card className={`h-full relative overflow-hidden glass-panel transition-all duration-700 ${config.bg} group`}>
      <div className="absolute inset-0 to-transparent pointer-events-none" />
      <CardHeader className="pb-3 border-b border-white/40">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-white/50 backdrop-blur-md flex items-center justify-center border border-white/60 shadow-sm">
              {config.icon}
            </div>
            <CardTitle className="text-sm font-semibold tracking-wide text-slate-800">
              Safety & Escalation
            </CardTitle>
          </div>
          {!isEmpty && (
            <Badge variant="outline" className={`text-[10px] px-2 py-0.5 uppercase tracking-wider font-semibold ${config.badge}`}>
              {escalation.urgencyLevel}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        {isEmpty ? (
          <div className="space-y-4 py-2 opacity-80">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">Clinical Diagnostics</span>
              <span className="text-[10px] font-medium text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Active
              </span>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-white/40 border border-white/50">
                <div className="flex items-center gap-2.5">
                  <div className="w-2 h-2 rounded-full border border-slate-300" />
                  <span className="text-[12px] font-medium text-slate-600">Emergent Red Flags</span>
                </div>
                <div className="h-4 w-8 bg-slate-100 rounded-md" />
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-white/40 border border-white/50">
                <div className="flex items-center gap-2.5">
                  <div className="w-2 h-2 rounded-full border border-slate-300" />
                  <span className="text-[12px] font-medium text-slate-600">Transfer Indicators</span>
                </div>
                <div className="h-4 w-8 bg-slate-100 rounded-md" />
              </div>
            </div>
            <div className="pt-2">
              <div className="h-2 w-20 bg-slate-200 rounded-full mb-2" />
              <div className="h-16 w-full bg-slate-50 rounded-xl border border-white/50" />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Red flags */}
            {escalation.redFlagsDetected.length > 0 && (
              <div className="animate-fade-slide-in">
                <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">
                  Red Flags Detected
                </p>
                <div className="flex flex-wrap gap-2">
                  {escalation.redFlagsDetected.map((flag, i) => (
                    <Badge
                      key={i}
                      variant="outline"
                      className="text-xs bg-rose-500/10 border-rose-500/20 text-rose-700 rounded-lg px-2.5 py-1 backdrop-blur-sm"
                    >
                      <ShieldAlert className="w-3 h-3 mr-1.5 opacity-70" /> {flag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Transfer status */}
            {escalation.transferRequired && (
              <div className="flex items-start gap-3 animate-fade-slide-in bg-rose-500/5 border border-rose-500/20 rounded-[16px] px-4 py-3 backdrop-blur-md">
                <ArrowRightCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-rose-600 font-semibold mb-0.5">
                    Transfer Required
                  </p>
                  <p className="text-sm text-rose-800 font-medium">
                    → {escalation.transferTarget}
                  </p>
                </div>
              </div>
            )}

            {/* Explanation */}
            {escalation.explanation && (
              <div className="animate-fade-slide-in">
                <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-1.5">
                  Assessment
                </p>
                <p className="text-[13px] text-slate-700 leading-relaxed bg-white/60 border border-white/80 p-3.5 rounded-[16px] shadow-sm backdrop-blur-md">
                  {escalation.explanation}
                </p>
              </div>
            )}

            {/* All clear */}
            {escalation.redFlagsDetected.length === 0 && !escalation.transferRequired && (
              <div className="flex items-center gap-2.5 text-[13px] text-emerald-700 font-medium animate-fade-slide-in bg-emerald-500/5 border border-emerald-500/20 p-3.5 rounded-[16px] shadow-sm backdrop-blur-md">
                <ShieldCheck className="w-4 h-4" />
                No clinical red flags detected
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
