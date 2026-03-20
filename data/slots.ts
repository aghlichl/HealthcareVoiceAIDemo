import { AppointmentSlot } from '@/lib/types';

// Generate slots relative to "today" so the demo always feels current
function daysFromNow(days: number, hour: number, minute: number = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export const SLOTS: AppointmentSlot[] = [
  // ── Today ──────────────────────────────────────────────
  // NP Johnson — same-day available
  {
    id: 'slot-today-np-1',
    providerId: 'np-johnson',
    locationId: 'main-office',
    visitTypeIds: ['annual-exam', 'extended-annual', 'problem-visit', 'postpartum'],
    dateTime: daysFromNow(0, 14, 30),
    available: true,
  },
  {
    id: 'slot-today-np-2',
    providerId: 'np-johnson',
    locationId: 'main-office',
    visitTypeIds: ['annual-exam', 'extended-annual', 'problem-visit'],
    dateTime: daysFromNow(0, 16, 0),
    available: true,
  },
  // CNM Williams — same-day available
  {
    id: 'slot-today-cnm-1',
    providerId: 'cnm-williams',
    locationId: 'main-office',
    visitTypeIds: ['prenatal-followup', 'postpartum', 'annual-exam'],
    dateTime: daysFromNow(0, 15, 0),
    available: true,
  },

  // ── Tomorrow ───────────────────────────────────────────
  {
    id: 'slot-1d-chen-1',
    providerId: 'dr-chen',
    locationId: 'main-office',
    visitTypeIds: ['annual-exam', 'extended-annual', 'problem-visit', 'new-gyn', 'pregnancy-confirm', 'new-ob'],
    dateTime: daysFromNow(1, 9, 0),
    available: true,
  },
  {
    id: 'slot-1d-chen-2',
    providerId: 'dr-chen',
    locationId: 'main-office',
    visitTypeIds: ['annual-exam', 'extended-annual', 'problem-visit', 'pregnancy-confirm'],
    dateTime: daysFromNow(1, 10, 0),
    available: true,
  },

  // ── 2 days from now ────────────────────────────────────
  {
    id: 'slot-2d-okafor-1',
    providerId: 'dr-okafor',
    locationId: 'main-office',
    visitTypeIds: ['annual-exam', 'extended-annual', 'problem-visit', 'new-gyn', 'pregnancy-confirm', 'new-ob'],
    dateTime: daysFromNow(2, 11, 0),
    available: true,
  },
  {
    id: 'slot-2d-martinez-1',
    providerId: 'dr-martinez',
    locationId: 'main-office',
    visitTypeIds: ['annual-exam', 'extended-annual', 'problem-visit', 'new-gyn', 'iud-consult'],
    dateTime: daysFromNow(2, 14, 0),
    available: true,
  },

  // ── 3 days from now ────────────────────────────────────
  {
    id: 'slot-3d-chen-1',
    providerId: 'dr-chen',
    locationId: 'satellite',
    visitTypeIds: ['annual-exam', 'problem-visit'],
    dateTime: daysFromNow(3, 9, 30),
    available: true,
  },
  {
    id: 'slot-3d-np-1',
    providerId: 'np-johnson',
    locationId: 'satellite',
    visitTypeIds: ['annual-exam', 'extended-annual', 'problem-visit'],
    dateTime: daysFromNow(3, 13, 0),
    available: true,
  },

  // ── 5 days from now ────────────────────────────────────
  {
    id: 'slot-5d-okafor-1',
    providerId: 'dr-okafor',
    locationId: 'main-office',
    visitTypeIds: ['annual-exam', 'extended-annual', 'new-gyn', 'pregnancy-confirm', 'new-ob', 'prenatal-followup'],
    dateTime: daysFromNow(5, 10, 0),
    available: true,
  },
  {
    id: 'slot-5d-cnm-1',
    providerId: 'cnm-williams',
    locationId: 'main-office',
    visitTypeIds: ['prenatal-followup', 'postpartum', 'annual-exam'],
    dateTime: daysFromNow(5, 11, 30),
    available: true,
  },

  // ── 7 days from now ────────────────────────────────────
  {
    id: 'slot-7d-chen-1',
    providerId: 'dr-chen',
    locationId: 'main-office',
    visitTypeIds: ['annual-exam', 'extended-annual', 'problem-visit', 'new-gyn', 'pregnancy-confirm', 'new-ob', 'iud-consult'],
    dateTime: daysFromNow(7, 9, 0),
    available: true,
  },
  {
    id: 'slot-7d-martinez-1',
    providerId: 'dr-martinez',
    locationId: 'main-office',
    visitTypeIds: ['annual-exam', 'extended-annual', 'problem-visit', 'new-gyn', 'iud-consult'],
    dateTime: daysFromNow(7, 14, 0),
    available: true,
  },

  // ── 10 days from now ───────────────────────────────────
  {
    id: 'slot-10d-okafor-1',
    providerId: 'dr-okafor',
    locationId: 'satellite',
    visitTypeIds: ['annual-exam', 'extended-annual', 'problem-visit', 'new-gyn'],
    dateTime: daysFromNow(10, 10, 0),
    available: true,
  },
  {
    id: 'slot-10d-np-1',
    providerId: 'np-johnson',
    locationId: 'main-office',
    visitTypeIds: ['annual-exam', 'extended-annual', 'problem-visit', 'postpartum'],
    dateTime: daysFromNow(10, 15, 0),
    available: true,
  },

  // ── Ultrasound-only slots (no provider, main office only) ──
  {
    id: 'us-slot-1d',
    providerId: '',
    locationId: 'main-office',
    visitTypeIds: ['ultrasound', 'pregnancy-confirm'],
    dateTime: daysFromNow(1, 8, 0),
    available: true,
  },
  {
    id: 'us-slot-2d',
    providerId: '',
    locationId: 'main-office',
    visitTypeIds: ['ultrasound', 'pregnancy-confirm'],
    dateTime: daysFromNow(2, 9, 0),
    available: true,
  },
  {
    id: 'us-slot-5d',
    providerId: '',
    locationId: 'main-office',
    visitTypeIds: ['ultrasound', 'pregnancy-confirm'],
    dateTime: daysFromNow(5, 8, 30),
    available: true,
  },
];
