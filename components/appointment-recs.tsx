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
    <Card className="h-full relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-slate-50 to-transparent pointer-events-none" />
      <CardHeader className="pb-3 border-b border-slate-200/60">
        <div className="flex items-center gap-2.5">
          <CalendarCheck className="w-4 h-4 text-primary" />
          <CardTitle className="text-sm font-semibold tracking-wide text-slate-800">
            Appointment Recommendations
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="pt-4 relative z-10">
        {isEmpty ? (
          <div className="flex flex-col items-center justify-center opacity-60 py-8">
            <CalendarCheck className="w-8 h-8 text-muted-foreground mb-3 opacity-30" />
            <p className="text-sm text-slate-500 text-center px-4">
              Recommendations will appear when enough info is collected
            </p>
          </div>
        ) : reasoning.escalationOverride ? (
          <div className="flex flex-col items-center justify-center py-8 space-y-3 bg-rose-50 border border-rose-200 rounded-xl shadow-sm">
            <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center text-rose-500 mb-1">
              <CalendarCheck className="w-5 h-5 opacity-80" />
            </div>
            <p className="text-sm text-rose-700 font-semibold tracking-wide">Scheduling Bypassed</p>
            <p className="text-xs text-rose-600/80 text-center max-w-[200px]">
              Patient escalated to clinical triage
            </p>
          </div>
        ) : recommendations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8">
            <div className="flex justify-center mb-4">
              <div className="w-2 h-2 rounded-full bg-primary/60 animate-bounce mx-1" style={{ animationDelay: '0s' }} />
              <div className="w-2 h-2 rounded-full bg-primary/60 animate-bounce mx-1" style={{ animationDelay: '0.2s' }} />
              <div className="w-2 h-2 rounded-full bg-primary/60 animate-bounce mx-1" style={{ animationDelay: '0.4s' }} />
            </div>
            <p className="text-sm text-slate-500/80 tracking-wide">
              Gathering information...
            </p>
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
      <div className="rounded-xl border border-teal-200 bg-gradient-to-br from-teal-50 to-transparent p-4 space-y-3 animate-fade-slide-in shadow-sm">
        <div className="flex items-center gap-1.5 mb-2">
          <Link2 className="w-4 h-4 text-teal-600" />
          <span className="text-[10px] uppercase tracking-widest text-teal-600 font-semibold">
            Linked Appointment Pair
          </span>
        </div>

        {/* Ultrasound slot */}
        <div className="bg-white rounded-lg p-3 border border-teal-100 transition-colors shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <Badge variant="outline" className="text-[10px] bg-teal-50 text-teal-700 border-teal-200 font-semibold px-2">
              1. Ultrasound
            </Badge>
            <span className="text-xs font-medium text-slate-700 tracking-wide">
              {formatDateTime(rec.ultrasoundSlot.dateTime)}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 flex items-center gap-1.5 uppercase font-medium tracking-wider">
            <MapPin className="w-3.5 h-3.5 text-teal-500" />
            {rec.ultrasoundLocation.name}
          </p>
        </div>

        {/* Gap indicator */}
        <div className="flex items-center justify-center gap-3 py-1 opacity-70">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-teal-300 to-transparent" />
          <span className="text-[10px] text-teal-600 font-bold uppercase tracking-widest">{rec.gapMinutes} min gap</span>
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-teal-300 to-transparent" />
        </div>

        {/* Provider slot */}
        <div className="bg-white rounded-lg p-3 border border-teal-100 transition-colors shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <Badge variant="outline" className="text-[10px] bg-teal-50 text-teal-700 border-teal-200 font-semibold px-2">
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
            <MapPin className="w-3.5 h-3.5 text-teal-500" />
            {rec.location.name}
          </p>
        </div>

        <p className="text-xs text-teal-700 italic pt-1 border-t border-teal-200/50">{rec.rationale}</p>
      </div>
    );
  }

  // Single recommendation
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 animate-fade-slide-in hover:border-primary/40 hover:bg-white transition-all shadow-sm">
      <div className="flex items-center justify-between mb-1">
        <Badge
          variant="outline"
          className="text-[10px] bg-primary/10 text-primary border-primary/20 font-semibold uppercase tracking-wider px-2"
        >
          Option {index + 1}
        </Badge>
        <span className="text-xs font-medium text-slate-700 flex items-center gap-1.5 tracking-wide bg-white px-2 py-0.5 rounded-md border border-slate-200 shadow-sm">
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
