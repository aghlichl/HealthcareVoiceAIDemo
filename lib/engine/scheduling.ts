import {
  CallerState,
  SchedulingReasoning,
  Recommendation,
  SingleRecommendation,
  LinkedRecommendation,
  AppointmentSlot,
  VisitType,
  Provider,
  Location,
} from '@/lib/types';
import { VISIT_TYPES } from '@/data/visit-types';
import { PROVIDERS } from '@/data/providers';
import { LOCATIONS } from '@/data/locations';
import { SLOTS } from '@/data/slots';

// ─── Visit-Type Resolution ─────────────────────────────────────

export function resolveVisitType(callerState: CallerState): SchedulingReasoning {
  const base: SchedulingReasoning = {
    candidateVisitTypes: [],
    selectedVisitType: null,
    selectionRationale: '',
    missingInfo: [],
    timingRule: null,
    doubleResourceNeeded: false,
    doubleResourceReason: null,
    escalationOverride: false,
  };

  // Rule 7: Non-scheduling routing
  const nonSchedulingIntents = ['billing', 'refill', 'nurse', 'transfer'];
  if (callerState.intent && nonSchedulingIntents.includes(callerState.intent)) {
    return {
      ...base,
      selectionRationale: `Non-scheduling request: ${callerState.intent}. Routing to appropriate department.`,
    };
  }

  // Determine candidate visit types based on intent
  let candidates: VisitType[] = [];
  let rationale = '';

  switch (callerState.intent) {
    case 'annual_exam': {
      candidates = VISIT_TYPES.filter((v) =>
        ['annual-exam', 'extended-annual'].includes(v.id)
      );

      // Rule 1: Annual exam spacing
      if (callerState.lastAnnualExamDate) {
        const lastDate = new Date(callerState.lastAnnualExamDate);
        const minDate = new Date(lastDate);
        minDate.setFullYear(minDate.getFullYear() + 1);
        minDate.setDate(minDate.getDate() + 1);

        if (new Date() < minDate) {
          rationale = `Annual exam too early — last exam was ${callerState.lastAnnualExamDate}. Minimum interval: 1 year + 1 day. Consider scheduling as problem visit.`;
          candidates = VISIT_TYPES.filter((v) => v.id === 'problem-visit');
        } else {
          const monthsSince = Math.round(
            (Date.now() - lastDate.getTime()) / (30 * 24 * 60 * 60 * 1000)
          );
          rationale = `Annual exam eligible — ${monthsSince} months since last exam.`;
        }
      }

      // Rule 2: Hidden complexity upgrade
      if (callerState.hasAdditionalConcernAffectingVisitType) {
        const concerns = callerState.additionalConcerns.join(', ');
        rationale = `${rationale} Additional concern (${concerns}) requires extended visit time — upgrading to 45-minute slot.`;
        candidates = VISIT_TYPES.filter((v) => v.id === 'extended-annual');
      }
      break;
    }

    case 'pregnancy_confirm': {
      candidates = VISIT_TYPES.filter((v) => v.id === 'pregnancy-confirm');
      rationale = 'Positive home pregnancy test — scheduling confirmation of pregnancy visit.';

      // Rule 3: Double-resource for pregnancy confirmation
      if (callerState.lmpDate) {
        const lmp = new Date(callerState.lmpDate);
        const weeksAgo = Math.round(
          (Date.now() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000)
        );
        rationale += ` LMP ~${weeksAgo} weeks ago.`;

        if (weeksAgo >= 4 && weeksAgo <= 12) {
          rationale += ' Requires dating ultrasound + provider follow-up (double-resource).';
          return {
            ...base,
            candidateVisitTypes: candidates,
            selectedVisitType: candidates[0] ?? null,
            selectionRationale: rationale,
            doubleResourceNeeded: true,
            doubleResourceReason:
              'Confirmation of pregnancy requires dating ultrasound before provider consultation',
            timingRule: 'Pregnancy confirmation typically scheduled at 6–8 weeks gestation',
          };
        }
      }
      break;
    }

    case 'problem_visit': {
      candidates = VISIT_TYPES.filter((v) =>
        ['problem-visit', 'new-gyn'].includes(v.id)
      );
      if (callerState.patientType === 'new') {
        candidates = VISIT_TYPES.filter((v) => v.id === 'new-gyn');
        rationale = 'New patient problem visit — scheduling as New GYN (45 min).';
      } else {
        candidates = VISIT_TYPES.filter((v) => v.id === 'problem-visit');
        rationale = 'Established patient problem visit (30 min).';
      }
      break;
    }

    case 'prenatal_followup': {
      candidates = VISIT_TYPES.filter((v) => v.id === 'prenatal-followup');
      rationale = 'Prenatal follow-up visit.';
      if (callerState.gestationalWeeks) {
        const w = callerState.gestationalWeeks;
        let cadence = '4 weeks';
        if (w >= 36) cadence = '1 week';
        else if (w >= 28) cadence = '2 weeks';
        rationale += ` At ${w} weeks, recommended cadence is every ${cadence}.`;
      }
      break;
    }

    default: {
      rationale = 'Determining visit type from conversation...';
      break;
    }
  }

  const selected =
    candidates.length === 1
      ? candidates[0]
      : candidates.find((c) =>
          callerState.hasAdditionalConcernAffectingVisitType
            ? c.id === 'extended-annual'
            : true
        ) ?? candidates[0] ?? null;

  const missing: string[] = [];
  if (!callerState.intent) missing.push('Reason for call');
  if (callerState.patientType === 'unknown') missing.push('New or established patient');
  if (callerState.intent === 'annual_exam' && !callerState.lastAnnualExamDate)
    missing.push('Date of last annual exam');

  return {
    ...base,
    candidateVisitTypes: candidates,
    selectedVisitType: selected,
    selectionRationale: rationale || 'Evaluating visit type...',
    missingInfo: missing,
    timingRule:
      callerState.intent === 'annual_exam'
        ? 'Annual exam ≥ 1 year + 1 day since last'
        : null,
  };
}

// ─── Slot Recommendation ────────────────────────────────────────

export function recommendSlots(
  callerState: CallerState,
  visitType: VisitType | null
): Recommendation[] {
  if (!visitType) return [];

  const providers = PROVIDERS;
  const locations = LOCATIONS;
  const allSlots = SLOTS.filter((s) => s.available);

  // Double-resource path
  if (callerState.needsUltrasound || visitType.requiresUltrasound) {
    return recommendLinkedSlots(callerState, visitType, allSlots, providers, locations);
  }

  // Single-resource path
  return recommendSingleSlots(callerState, visitType, allSlots, providers, locations);
}

function recommendSingleSlots(
  callerState: CallerState,
  visitType: VisitType,
  allSlots: AppointmentSlot[],
  providers: Provider[],
  locations: Location[]
): SingleRecommendation[] {
  let compatible = allSlots.filter(
    (s) => s.visitTypeIds.includes(visitType.id) && s.providerId !== ''
  );

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayEnd = new Date(today);
  todayEnd.setHours(23, 59, 59, 999);

  // Same-day fallback logic (Rule 4)
  if (callerState.requestedTimeframe === 'same_day') {
    const todaySlots = compatible.filter((s) => {
      const d = new Date(s.dateTime);
      const provider = providers.find((p) => p.id === s.providerId);
      return d >= today && d <= todayEnd && provider?.allowsSameDayScheduling;
    });

    if (todaySlots.length > 0) {
      compatible = todaySlots;
    } else {
      // Relax: no same-day MD → show NP/CNM today
      const fallback = compatible.filter((s) => {
        const d = new Date(s.dateTime);
        const provider = providers.find((p) => p.id === s.providerId);
        return d >= today && d <= todayEnd && provider?.allowsSameDayScheduling;
      });
      if (fallback.length > 0) compatible = fallback;
    }
  }

  // Provider preference filtering (Rule 6)
  if (callerState.preferredProviderId) {
    const preferred = compatible.filter(
      (s) => s.providerId === callerState.preferredProviderId
    );
    if (preferred.length > 0) compatible = preferred;
  } else if (callerState.preferredProviderGender) {
    const genderMatch = compatible.filter((s) => {
      const p = providers.find((pr) => pr.id === s.providerId);
      return p?.gender === callerState.preferredProviderGender;
    });
    if (genderMatch.length > 0) compatible = genderMatch;
  } else if (callerState.preferredCredentialType) {
    const credMatch = compatible.filter((s) => {
      const p = providers.find((pr) => pr.id === s.providerId);
      return p?.credentials === callerState.preferredCredentialType;
    });
    if (credMatch.length > 0) compatible = credMatch;
  }

  // Location preference
  if (callerState.locationPreference) {
    const locMatch = compatible.filter(
      (s) => s.locationId === callerState.locationPreference
    );
    if (locMatch.length > 0) compatible = locMatch;
  }

  // Sort by earliest
  compatible.sort(
    (a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime()
  );

  // Return top 3
  return compatible.slice(0, 3).map((slot): SingleRecommendation => {
    const provider = providers.find((p) => p.id === slot.providerId)!;
    const location = locations.find((l) => l.id === slot.locationId)!;
    let rationale = `Earliest available ${visitType.name}`;
    if (callerState.preferredProviderId === slot.providerId)
      rationale = `With preferred provider ${provider.name}`;
    if (callerState.requestedTimeframe === 'same_day')
      rationale = provider.allowsSameDayScheduling
        ? `Same-day availability with ${provider.name} (${provider.credentials})`
        : `Earliest available — same-day physician scheduling unavailable`;

    return {
      type: 'single',
      slot,
      provider,
      location,
      visitType,
      rationale,
    };
  });
}

function recommendLinkedSlots(
  callerState: CallerState,
  visitType: VisitType,
  allSlots: AppointmentSlot[],
  providers: Provider[],
  locations: Location[]
): LinkedRecommendation[] {
  // Find ultrasound slots at US-capable locations
  const usLocations = locations.filter((l) => l.hasUltrasound);
  const usLocationIds = new Set(usLocations.map((l) => l.id));

  const usSlots = allSlots.filter(
    (s) =>
      s.visitTypeIds.some((id) => id === 'ultrasound' || id === 'pregnancy-confirm') &&
      usLocationIds.has(s.locationId)
  );

  const providerSlots = allSlots.filter(
    (s) =>
      s.providerId !== '' &&
      s.visitTypeIds.includes(visitType.id) &&
      usLocationIds.has(s.locationId) // same location
  );

  const pairs: LinkedRecommendation[] = [];

  for (const us of usSlots) {
    const usEnd = new Date(us.dateTime);
    usEnd.setMinutes(usEnd.getMinutes() + 30); // US duration

    for (const prov of providerSlots) {
      const provStart = new Date(prov.dateTime);
      const gapMs = provStart.getTime() - usEnd.getTime();
      const gapMin = gapMs / (60 * 1000);

      if (
        gapMin >= 30 &&
        gapMin <= 120 &&
        prov.locationId === us.locationId
      ) {
        const provider = providers.find((p) => p.id === prov.providerId)!;
        const location = locations.find((l) => l.id === us.locationId)!;

        // Prefer preferred provider
        let rationale = `Ultrasound at ${formatTime(us.dateTime)} → ${provider.name} at ${formatTime(prov.dateTime)} (${Math.round(gapMin)} min gap)`;
        if (callerState.preferredProviderId === prov.providerId)
          rationale += ' — with preferred provider';

        pairs.push({
          type: 'linked',
          ultrasoundSlot: us,
          providerSlot: prov,
          ultrasoundLocation: location,
          provider,
          location,
          visitType,
          gapMinutes: Math.round(gapMin),
          rationale,
        });
      }
    }
  }

  // Sort by preference match first, then by earliness
  pairs.sort((a, b) => {
    const aPref = a.provider.id === callerState.preferredProviderId ? 0 : 1;
    const bPref = b.provider.id === callerState.preferredProviderId ? 0 : 1;
    if (aPref !== bPref) return aPref - bPref;
    return (
      new Date(a.ultrasoundSlot.dateTime).getTime() -
      new Date(b.ultrasoundSlot.dateTime).getTime()
    );
  });

  return pairs.slice(0, 2);
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}
