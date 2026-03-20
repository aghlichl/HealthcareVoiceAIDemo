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
          ? 'bg-white/[0.02] border-white/[0.05] shadow-sm'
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
          className={`text-sm ${
            isPopulated ? 'text-foreground font-medium' : 'text-muted-foreground/60 tracking-wider'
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
    <Card className="h-full relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />
      <CardHeader className="pb-3 border-b border-white/[0.04]">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold tracking-wide text-foreground">
            Caller Context
          </CardTitle>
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
          <div className="flex flex-col items-center justify-center opacity-60 py-8">
            <User className="w-8 h-8 text-muted-foreground mb-3 opacity-30" />
            <p className="text-sm text-muted-foreground text-center">
              Caller facts will appear here during a call
            </p>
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
