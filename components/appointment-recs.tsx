'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAppState } from '@/lib/store';
import { CalendarCheck, User, MapPin, Clock, Link2 } from 'lucide-react';
import { Recommendation } from '@/lib/types';

export function AppointmentRecs() {
  const { recommendations, callStatus, reasoning } = useAppState();

  const isEmpty = callStatus === 'idle';

  return (
    <Card className="h-full relative overflow-hidden glass-panel group shadow-[0_12px_40px_rgba(13,148,136,0.04)]">
      <div className="absolute inset-0 bg-gradient-to-b from-teal-500/5 to-transparent pointer-events-none" />
      <CardHeader className="pb-3 border-b border-white/60 bg-white/30">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center border border-teal-500/20 shadow-sm">
            <CalendarCheck className="w-4 h-4 text-teal-600" />
          </div>
          <CardTitle className="text-[15px] font-bold tracking-wide text-slate-800">
            Appointment Recommendations
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="pt-4 relative z-10">
        {isEmpty ? (
          <div className="flex flex-col items-center justify-center opacity-70 py-10 space-y-4">
            <div className="w-14 h-14 rounded-full bg-white/50 backdrop-blur-md border border-white/60 flex items-center justify-center">
              <CalendarCheck className="w-6 h-6 text-slate-500" />
            </div>
            <p className="text-[13px] text-slate-500 font-medium tracking-wide text-center px-4">
              Recommendations will appear when enough info is collected
            </p>
          </div>
        ) : reasoning.escalationOverride ? (
          <div className="flex flex-col items-center justify-center py-8 space-y-3 bg-rose-500/5 border border-rose-500/20 rounded-[16px] shadow-sm backdrop-blur-md m-4">
            <div className="w-12 h-12 rounded-full bg-rose-100/80 flex items-center justify-center border border-rose-200 shadow-sm mb-1">
              <CalendarCheck className="w-5 h-5 text-rose-600 opacity-90" />
            </div>
            <p className="text-sm text-rose-700 font-semibold tracking-wide">Scheduling Bypassed</p>
            <p className="text-[13px] text-rose-600/80 text-center max-w-[200px] font-medium">
              Patient escalated to clinical triage
            </p>
          </div>
        ) : recommendations.length === 0 ? (
          <div className="space-y-4 py-2 opacity-80">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
              <span className="text-[10px] uppercase tracking-widest text-teal-600 font-semibold">Generating Options</span>
            </div>
            <div className="space-y-3">
              {[1, 2].map(i => (
                <div key={i} className="bg-white/40 border border-white/50 rounded-2xl p-4 space-y-3 shadow-sm animate-pulse" style={{ animationDelay: `${i * 0.2}s` }}>
                  <div className="flex items-center justify-between">
                    <div className="h-4 w-16 bg-teal-500/10 rounded-md" />
                    <div className="h-4 w-24 bg-white/50 rounded-md" />
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <div className="w-4 h-4 rounded-full bg-white/60" />
                    <div className="h-3 w-32 bg-white/50 rounded-full" />
                  </div>
                  <div className="h-2.5 w-48 bg-white/40 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {recommendations.map((rec, i) => (
              <RecommendationCard key={i} rec={rec} index={i} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function RecommendationCard({ rec, index }: { rec: Recommendation; index: number }) {
  if (rec.type === 'linked') {
    return (
      <div className="rounded-[16px] border border-brand-cyan/20 bg-gradient-to-br from-brand-cyan/5 to-transparent p-4 space-y-3 animate-fade-slide-in shadow-sm backdrop-blur-md">
        <div className="flex items-center gap-1.5 mb-2">
          <Link2 className="w-4 h-4 text-teal-600" />
          <span className="text-[10px] uppercase tracking-widest text-teal-600 font-semibold">
            Linked Appointment Pair
          </span>
        </div>

        {/* Ultrasound slot */}
        <div className="bg-white/70 backdrop-blur-md rounded-[12px] p-3 border border-brand-cyan/20 shadow-sm transition-all hover:bg-white/90">
          <div className="flex items-center justify-between mb-2">
            <Badge variant="outline" className="text-[10px] bg-brand-cyan/10 text-[#2B8B9E] border-brand-cyan/20 font-semibold px-2">
              1. Ultrasound
            </Badge>
            <span className="text-xs font-medium text-slate-700 tracking-wide">
              {formatDateTime(rec.ultrasoundSlot.dateTime)}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 flex items-center gap-1.5 uppercase font-medium tracking-wider">
            <MapPin className="w-3.5 h-3.5 text-brand-cyan" />
            {rec.ultrasoundLocation.name}
          </p>
        </div>

        {/* Gap indicator */}
        <div className="flex items-center justify-center gap-3 py-1 opacity-70">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-teal-300 to-transparent" />
          <span className="text-[10px] text-teal-600 font-bold uppercase tracking-widest">{rec.gapMinutes} min gap</span>
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-teal-300 to-transparent" />
        </div>

        <div className="bg-white/70 backdrop-blur-md rounded-[12px] p-3 border border-brand-cyan/20 shadow-sm transition-all hover:bg-white/90">
          <div className="flex items-center justify-between mb-2">
            <Badge variant="outline" className="text-[10px] bg-brand-cyan/10 text-[#2B8B9E] border-brand-cyan/20 font-semibold px-2">
              2. Provider Visit
            </Badge>
            <span className="text-xs font-medium text-slate-700 tracking-wide">
              {formatDateTime(rec.providerSlot.dateTime)}
            </span>
          </div>
          <p className="text-sm font-semibold text-slate-800 flex items-center gap-2 tracking-wide">
            <User className="w-4 h-4 text-slate-400" />
            {rec.provider.name}
            <Badge variant="outline" className="text-[9px] px-1.5 py-0 border-slate-200 text-slate-500 bg-slate-50">
              {rec.provider.credentials}
            </Badge>
          </p>
          <p className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-1.5 uppercase font-medium tracking-wider">
            <MapPin className="w-3.5 h-3.5 text-brand-cyan" />
            {rec.location.name}
          </p>
        </div>

        <p className="text-xs text-[#2B8B9E] italic pt-1 border-t border-brand-cyan/20">{rec.rationale}</p>
      </div>
    );
  }

  // Single recommendation
  return (
    <div className="rounded-[16px] border border-white/60 bg-white/40 p-4 space-y-2 animate-fade-slide-in hover:border-primary/40 hover:bg-white/70 hover:shadow-md transition-all duration-300 shadow-sm backdrop-blur-md cursor-pointer group">
      <div className="flex items-center justify-between mb-1">
        <Badge
          variant="outline"
          className="text-[10px] bg-primary/10 text-primary border-primary/20 font-semibold uppercase tracking-wider px-2"
        >
          Option {index + 1}
        </Badge>
        <span className="text-[13px] font-medium text-slate-800 flex items-center gap-1.5 tracking-wide bg-white/80 px-2.5 py-1 rounded-[8px] border border-white shadow-sm group-hover:bg-white transition-colors">
          <Clock className="w-3.5 h-3.5 text-primary" />
          {formatDateTime(rec.slot.dateTime)}
        </span>
      </div>
      <p className="text-sm font-semibold text-slate-800 flex items-center gap-2 tracking-wide pt-1">
        <User className="w-4 h-4 text-slate-400" />
        {rec.provider.name}
        <Badge variant="outline" className="text-[9px] px-1.5 py-0 border-slate-200 text-slate-500 bg-white shadow-sm">
          {rec.provider.credentials}
        </Badge>
      </p>
      <div className="flex items-center gap-4 pt-1">
        <p className="text-[11px] text-slate-500 flex items-center gap-1.5 uppercase font-medium tracking-wider">
          <MapPin className="w-3.5 h-3.5 text-primary" />
          {rec.location.name}
        </p>
        <p className="text-[11px] text-slate-500 flex items-center gap-1.5 uppercase font-medium tracking-wider">
          <CalendarCheck className="w-3.5 h-3.5 text-primary" />
          {rec.visitType.name} ({rec.visitType.duration}m)
        </p>
      </div>
      <p className="text-[11px] text-slate-600/90 italic pt-2 mt-2 border-t border-slate-200">{rec.rationale}</p>
    </div>
  );
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  let dayStr: string;
  if (d.toDateString() === today.toDateString()) {
    dayStr = 'Today';
  } else if (d.toDateString() === tomorrow.toDateString()) {
    dayStr = 'Tomorrow';
  } else {
    dayStr = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  }

  const timeStr = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  return `${dayStr}, ${timeStr}`;
}
