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
      badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      bg: 'bg-gradient-to-b from-slate-50',
    },
    urgent: {
      icon: <ShieldAlert className="w-4 h-4 text-amber-500" />,
      badge: 'bg-amber-50 text-amber-700 border-amber-200',
      bg: 'bg-amber-50/50 shadow-[inset_0_0_40px_rgba(245,158,11,0.02)] border-amber-200/50',
    },
    emergent: {
      icon: <ShieldAlert className="w-4 h-4 text-rose-600 animate-pulse" />,
      badge: 'bg-rose-100/50 text-rose-700 border-rose-300 shadow-sm',
      bg: 'bg-rose-50/80 shadow-[inset_0_0_40px_rgba(244,63,94,0.05)] border-rose-200',
    },
  };

  const config = urgencyConfig[escalation.urgencyLevel];

  return (
    <Card className={`h-full relative overflow-hidden transition-all duration-700 ${config.bg}`}>
      <div className="absolute inset-0 to-transparent pointer-events-none" />
      <CardHeader className="pb-3 border-b border-slate-200/60">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {config.icon}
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
          <div className="flex flex-col items-center justify-center opacity-60 py-4">
            <p className="text-sm text-slate-500 text-center">
              Safety monitoring active during calls
            </p>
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
                      className="text-xs bg-rose-50 border-rose-200 text-rose-700 rounded-lg px-2.5 py-1"
                    >
                      <ShieldAlert className="w-3 h-3 mr-1.5 opacity-70" /> {flag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Transfer status */}
            {escalation.transferRequired && (
              <div className="flex items-start gap-3 animate-fade-slide-in bg-rose-50 border border-rose-200 rounded-xl px-4 py-3">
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
                <p className="text-sm text-slate-700 leading-relaxed bg-white border border-slate-200 p-3 rounded-xl shadow-sm">
                  {escalation.explanation}
                </p>
              </div>
            )}

            {/* All clear */}
            {escalation.redFlagsDetected.length === 0 && !escalation.transferRequired && (
              <div className="flex items-center gap-2.5 text-sm text-emerald-700 animate-fade-slide-in bg-emerald-50 border border-emerald-200 p-3 rounded-xl shadow-sm">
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
