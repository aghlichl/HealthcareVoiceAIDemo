'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAppState } from '@/lib/store';
import { User, Baby, Calendar, MapPin, Stethoscope, Globe, CreditCard } from 'lucide-react';

interface FieldRowProps {
  icon: React.ReactNode;
  label: string;
  value: string | null | undefined;
  variant?: 'default' | 'highlight' | 'warning';
}

function FieldRow({ icon, label, value, variant = 'default' }: FieldRowProps) {
  const displayValue = value || '—';
  const isPopulated = !!value;

  return (
    <div
      className={`flex items-start gap-3 py-2 px-3 rounded-xl transition-all duration-300 border ${
        isPopulated ? 'animate-fade-slide-in' : ''
      } ${
        variant === 'highlight'
          ? 'bg-teal-500/10 border-teal-500/20'
          : variant === 'warning'
          ? 'bg-amber-500/10 border-amber-500/20'
          : isPopulated
          ? 'bg-white/40 border-white/60 shadow-sm backdrop-blur-md'
          : 'border-transparent opacity-50 grayscale'
      }`}
    >
      <div className={`mt-0.5 shrink-0 ${variant === 'highlight' ? 'text-teal-400' : variant === 'warning' ? 'text-amber-400' : 'text-muted-foreground'}`}>
        {icon}
      </div>
      <div className="min-w-0 flex-1 mt-0.5">
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold mb-0.5">
          {label}
        </p>
        <p
          className={`text-[13px] ${
            isPopulated ? 'text-slate-800 font-medium' : 'text-slate-500 tracking-wider'
          }`}
        >
          {displayValue}
        </p>
      </div>
    </div>
  );
}

export function CallerContext() {
  const { callerState, callStatus } = useAppState();
  const s = callerState;

  const intentDisplay = s.intent
    ? s.intent.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    : null;

  const patientTypeDisplay =
    s.patientType === 'unknown' ? null : s.patientType === 'new' ? 'New Patient' : 'Established Patient';

  const pregnancyDisplay = s.isPregnant === null
    ? null
    : s.isPregnant
    ? `Yes${s.gestationalWeeks ? ` (${s.gestationalWeeks} weeks)` : ''}`
    : 'No';

  const providerDisplay = s.preferredProviderId
    ? formatProviderId(s.preferredProviderId)
    : s.preferredProviderGender
    ? `Prefers ${s.preferredProviderGender} provider`
    : s.preferredCredentialType
    ? `Prefers ${s.preferredCredentialType}`
    : null;

  const timeframeDisplay = s.requestedTimeframe
    ? s.requestedTimeframe.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    : null;

  const isEmpty = callStatus === 'idle';

  return (
    <Card className="h-full relative overflow-hidden glass-panel group shadow-[0_12px_40px_rgba(59,130,246,0.04)]">
      <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-transparent pointer-events-none" />
      <CardHeader className="pb-3 border-b border-white/60 bg-white/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-500/20 shadow-sm">
              <User className="w-4 h-4 text-blue-500" />
            </div>
            <CardTitle className="text-[15px] font-bold tracking-wide text-slate-800">
              Caller Context
            </CardTitle>
          </div>
          {s.urgencyLevel !== 'routine' && (
            <Badge
              variant={s.urgencyLevel === 'emergent' ? 'destructive' : 'default'}
              className={`text-[10px] px-2 py-0.5 uppercase tracking-wider font-semibold ${
                s.urgencyLevel === 'emergent'
                  ? 'bg-rose-500/20 text-rose-400 border-rose-500/30 shadow-[0_0_15px_rgba(244,63,94,0.2)]'
                  : 'bg-amber-500/20 text-amber-400 border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
              }`}
            >
              <div className={`w-1.5 h-1.5 rounded-full mr-1.5 inline-block ${s.urgencyLevel === 'emergent' ? 'bg-rose-500 animate-pulse' : 'bg-amber-500'}`} />
              {s.urgencyLevel}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-2 pt-4">
        {isEmpty ? (
          <div className="space-y-4 py-2 animate-pulse opacity-80">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">Awaiting Intake</span>
              <div className="h-4 w-24 bg-blue-500/10 rounded-full" />
            </div>
            <div className="space-y-3.5">
              {[
                { label: 'Patient Type' },
                { label: 'Primary Intent' },
                { label: 'Pregnancy Status' }
              ].map((field, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-100 flex-shrink-0 border border-white" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-2 w-20 bg-slate-200 rounded-full" />
                    <div className="h-3 w-32 bg-slate-100 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
            <div className="pt-4 border-t border-white/50 mt-4">
              <div className="h-2 w-24 bg-slate-200 rounded-full mb-3" />
              <div className="flex gap-2">
                <div className="h-6 w-20 bg-slate-100 rounded-full border border-white" />
                <div className="h-6 w-24 bg-slate-100 rounded-full border border-white" />
              </div>
            </div>
          </div>
        ) : (
          <>
            <FieldRow icon={<Stethoscope className="w-4 h-4" />} label="Intent" value={intentDisplay} variant={intentDisplay ? 'highlight' : 'default'} />
            <FieldRow icon={<User className="w-4 h-4" />} label="Patient Status" value={patientTypeDisplay} />
            <FieldRow icon={<Baby className="w-4 h-4" />} label="Pregnancy" value={pregnancyDisplay} variant={s.isPregnant ? 'highlight' : 'default'} />
            {s.lmpDate && (
              <FieldRow icon={<Calendar className="w-4 h-4" />} label="LMP Date" value={s.lmpDate} />
            )}
            <FieldRow icon={<User className="w-4 h-4" />} label="Provider Preference" value={providerDisplay} />
            <FieldRow icon={<MapPin className="w-4 h-4" />} label="Location" value={s.locationPreference ? formatLocationId(s.locationPreference) : null} />
            <FieldRow icon={<Calendar className="w-4 h-4" />} label="Timeframe" value={timeframeDisplay} variant={s.requestedTimeframe === 'same_day' ? 'warning' : 'default'} />
            <FieldRow icon={<Globe className="w-4 h-4" />} label="Language" value={s.interpreterNeeded ? `${s.language} (interpreter)` : null} />
            <FieldRow icon={<CreditCard className="w-4 h-4" />} label="Insurance" value={s.insuranceMentioned} />
            {s.additionalConcerns.length > 0 && (
              <div className="pt-3 animate-fade-slide-in">
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold px-1 mb-2">
                  Additional Concerns
                </p>
                <div className="flex flex-wrap gap-2">
                  {s.additionalConcerns.map((c, i) => (
                    <Badge
                      key={i}
                      variant="outline"
                      className="text-xs bg-amber-500/10 border-amber-500/20 text-amber-400 rounded-lg px-2.5 py-1"
                    >
                      {c}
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

function formatProviderId(id: string): string {
  return id
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/^(Dr|Np|Cnm) /, (m) => m.toUpperCase());
}

function formatLocationId(id: string): string {
  return id
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
