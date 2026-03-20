import { RedFlagRule } from '@/lib/types';

export const RED_FLAGS: RedFlagRule[] = [
  {
    phrases: ['severe cramping', 'bad cramps', 'intense cramping', 'really bad cramps'],
    category: 'pain',
    label: 'Severe cramping',
  },
  {
    phrases: ['bleeding heavily', 'soaking through', 'a lot of blood', 'heavy bleeding', 'hemorrhage'],
    category: 'hemorrhage',
    label: 'Heavy bleeding',
  },
  {
    phrases: ['baby not moving', 'decreased movement', 'less kicking', 'hasn\'t moved', 'stopped moving'],
    category: 'fetal_movement',
    label: 'Decreased fetal movement',
  },
  {
    phrases: ['contractions', 'tightening', 'coming in waves'],
    category: 'preterm_labor',
    label: 'Possible contractions',
  },
  {
    phrases: ['leaking fluid', 'water broke', 'gush of fluid', 'fluid leaking'],
    category: 'membrane_rupture',
    label: 'Possible membrane rupture',
  },
  {
    phrases: ['severe pelvic pain', 'one-sided pain', 'sharp pain on one side'],
    category: 'ectopic_risk',
    label: 'Suspected ectopic pregnancy',
  },
  {
    phrases: ['post-op complication', 'after surgery', 'incision opening', 'wound infection', 'surgical site'],
    category: 'post_op',
    label: 'Post-operative complication',
  },
  {
    phrases: ['fever after delivery', 'postpartum bleeding', 'postpartum fever', 'fever since giving birth'],
    category: 'postpartum_emergency',
    label: 'Urgent postpartum concern',
  },
];
