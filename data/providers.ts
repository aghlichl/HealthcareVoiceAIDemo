import { Provider } from '@/lib/types';

export const PROVIDERS: Provider[] = [
  {
    id: 'dr-chen',
    name: 'Dr. Sarah Chen',
    credentials: 'MD',
    gender: 'female',
    specialties: ['general-gyn', 'high-risk-ob', 'prenatal'],
    locationIds: ['main-office', 'satellite'],
    allowsSameDayScheduling: false,
  },
  {
    id: 'dr-martinez',
    name: 'Dr. James Martinez',
    credentials: 'MD',
    gender: 'male',
    specialties: ['general-gyn', 'prenatal', 'minimally-invasive-surgery'],
    locationIds: ['main-office'],
    allowsSameDayScheduling: false,
  },
  {
    id: 'dr-okafor',
    name: 'Dr. Adaeze Okafor',
    credentials: 'DO',
    gender: 'female',
    specialties: ['general-gyn', 'prenatal', 'adolescent-gyn'],
    locationIds: ['main-office', 'satellite'],
    allowsSameDayScheduling: false,
  },
  {
    id: 'np-johnson',
    name: 'Rebecca Johnson',
    credentials: 'NP',
    gender: 'female',
    specialties: ['general-gyn', 'well-woman', 'contraception'],
    locationIds: ['main-office', 'satellite'],
    allowsSameDayScheduling: true,
  },
  {
    id: 'cnm-williams',
    name: 'Diane Williams',
    credentials: 'CNM',
    gender: 'female',
    specialties: ['prenatal', 'postpartum', 'well-woman'],
    locationIds: ['main-office'],
    allowsSameDayScheduling: true,
  },
];
