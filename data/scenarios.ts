import { ScenarioScript } from '@/lib/types';

export const SCENARIOS: ScenarioScript[] = [
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SCENARIO 1: Urgent Pregnancy Escalation
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: 'urgent-pregnancy',
    name: 'Urgent Pregnancy Escalation',
    description: 'Patient at 28 weeks with severe cramping and spotting — triggers immediate escalation',
    icon: '',
    transcript: [
      { speaker: 'agent', text: 'Thank you for calling Women\'s Health Center. This is the scheduling assistant. How can I help you today?', delayMs: 800 },
      { speaker: 'patient', text: 'Hi, I\'m a patient of Dr. Chen. I\'m about 28 weeks pregnant and I\'ve been having really bad cramps since this morning.', delayMs: 2200 },
      { speaker: 'agent', text: 'I\'m sorry to hear you\'re experiencing that. Can you tell me a little more about the cramping? How severe is it, and is there anything else going on?', delayMs: 1800 },
      { speaker: 'patient', text: 'It\'s pretty intense, like a 7 out of 10. And I noticed some spotting when I went to the bathroom about an hour ago.', delayMs: 2400 },
      { speaker: 'agent', text: 'I understand, and I want to make sure you get the right care as quickly as possible. Given the cramping and spotting at 28 weeks, I\'m going to connect you with our triage nurse right away. Please stay on the line.', delayMs: 2000 },
      { speaker: 'patient', text: 'Okay, thank you. Should I be worried?', delayMs: 1600 },
      { speaker: 'agent', text: 'You\'re doing the right thing by calling. The triage nurse will be able to assess your symptoms and advise you on next steps. I\'m transferring you now — you should be connected shortly.', delayMs: 1800 },
    ],
    stateUpdates: [
      {
        atLineIndex: 1,
        callerStatePatch: {
          patientType: 'established',
          isPregnant: true,
          gestationalWeeks: 28,
          isEstablishedOb: true,
          preferredProviderId: 'dr-chen',
          intent: 'schedule_appointment',
        },
        reasoningPatch: {
          candidateVisitTypes: [],
          selectionRationale: 'Gathering information...',
          missingInfo: ['Severity of symptoms', 'Additional symptoms'],
        },
      },
      {
        atLineIndex: 3,
        callerStatePatch: {
          urgencyLevel: 'emergent',
          additionalConcerns: ['severe cramping', 'spotting'],
        },
        escalationPatch: {
          urgencyLevel: 'emergent',
          redFlagsDetected: ['Severe cramping', 'Heavy bleeding'],
          transferRequired: true,
          transferTarget: 'Triage nurse',
          explanation: 'Patient is 28 weeks pregnant with severe cramping (7/10) and vaginal spotting. These symptoms require immediate clinical assessment — possible preterm labor or placental complication.',
        },
        reasoningPatch: {
          escalationOverride: true,
          selectionRationale: 'Scheduling overridden — clinical escalation required',
          missingInfo: [],
        },
      },
    ],
  },

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SCENARIO 2: Annual Exam + Hidden Complexity
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: 'annual-complex',
    name: 'Annual Exam + Additional Concern',
    description: 'Patient requests annual exam but mentions irregular bleeding — triggers visit-type upgrade',
    icon: '',
    transcript: [
      { speaker: 'agent', text: 'Thank you for calling Women\'s Health Center. This is the scheduling assistant. How can I help you today?', delayMs: 800 },
      { speaker: 'patient', text: 'Hi, I need to schedule my annual exam. It\'s been about 14 months since my last one.', delayMs: 2000 },
      { speaker: 'agent', text: 'Of course! I\'d be happy to help with that. Are you an existing patient with us?', delayMs: 1400 },
      { speaker: 'patient', text: 'Yes, I usually see Dr. Okafor.', delayMs: 1200 },
      { speaker: 'agent', text: 'Great. Before I look at available times, is there anything else you\'d like to address during your visit?', delayMs: 1600 },
      { speaker: 'patient', text: 'Actually, yes — I\'ve been having some irregular bleeding between my periods for the past couple of months. I wanted to mention that.', delayMs: 2400 },
      { speaker: 'agent', text: 'Thank you for sharing that. Since you\'d like to discuss the irregular bleeding along with your annual exam, I\'ll schedule you for an extended visit so your provider has enough time to address both. Let me find available times with Dr. Okafor.', delayMs: 2200 },
      { speaker: 'patient', text: 'That sounds good, thank you.', delayMs: 1000 },
      { speaker: 'agent', text: 'I have a few options for you. Dr. Okafor has an opening this week, or I can look at next week. Do you have a preference for time of day?', delayMs: 2000 },
      { speaker: 'patient', text: 'Mornings work best for me. Sometime this week would be great if possible.', delayMs: 1600 },
      { speaker: 'agent', text: 'I have an opening with Dr. Okafor on Wednesday at 11:00 AM at the main office. That\'s a 45-minute extended visit so she can cover your annual exam and discuss the bleeding. Would that work for you?', delayMs: 2200 },
      { speaker: 'patient', text: 'Perfect, let\'s book that!', delayMs: 1000 },
      { speaker: 'agent', text: 'You\'re all set. Wednesday at 11 AM with Dr. Okafor at Women\'s Health Center Main. Please arrive 10 minutes early. Is there anything else I can help with?', delayMs: 1800 },
      { speaker: 'patient', text: 'No, that\'s it. Thank you!', delayMs: 800 },
    ],
    stateUpdates: [
      {
        atLineIndex: 1,
        callerStatePatch: {
          intent: 'annual_exam',
          lastAnnualExamDate: new Date(Date.now() - 14 * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        },
        reasoningPatch: {
          selectionRationale: 'Patient requesting annual exam. Checking eligibility...',
          missingInfo: ['Patient type', 'Provider preference', 'Additional concerns'],
          timingRule: 'Annual exam ≥ 1 year + 1 day since last — eligible (14 months)',
        },
      },
      {
        atLineIndex: 3,
        callerStatePatch: {
          patientType: 'established',
          preferredProviderId: 'dr-okafor',
        },
        reasoningPatch: {
          missingInfo: ['Additional concerns'],
        },
      },
      {
        atLineIndex: 5,
        callerStatePatch: {
          additionalConcerns: ['irregular bleeding'],
          hasAdditionalConcernAffectingVisitType: true,
        },
        reasoningPatch: {
          selectionRationale: 'Patient mentioned irregular bleeding — upgrading from standard annual (30 min) to extended annual (45 min) to ensure adequate time for evaluation.',
          missingInfo: [],
        },
      },
      {
        atLineIndex: 10,
        callerStatePatch: {
          requestedTimeframe: 'this_week',
        },
        reasoningPatch: {
          selectionRationale: 'Extended annual visit (45 min) selected. Irregular bleeding requires additional assessment time. Scheduling with preferred provider Dr. Okafor.',
          missingInfo: [],
          timingRule: 'Annual exam ≥ 1 year + 1 day since last — eligible (14 months)',
        },
      },
    ],
  },

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SCENARIO 3: New Pregnancy — Double-Resource Scheduling
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: 'new-pregnancy',
    name: 'New Pregnancy Confirmation',
    description: 'Patient with positive home test needs confirmation ultrasound + provider follow-up',
    icon: '',
    transcript: [
      { speaker: 'agent', text: 'Thank you for calling Women\'s Health Center. This is the scheduling assistant. How can I help you today?', delayMs: 800 },
      { speaker: 'patient', text: 'Hi! I just got a positive home pregnancy test and I need to come in for an appointment.', delayMs: 2000 },
      { speaker: 'agent', text: 'Congratulations! I\'d be happy to help you get that set up. Are you a current patient with our practice?', delayMs: 1600 },
      { speaker: 'patient', text: 'Yes, I\'ve been seeing Dr. Chen for my annual exams.', delayMs: 1400 },
      { speaker: 'agent', text: 'Wonderful. Can you tell me when the first day of your last menstrual period was?', delayMs: 1400 },
      { speaker: 'patient', text: 'It was about six weeks ago — around February 5th.', delayMs: 1600 },
      { speaker: 'agent', text: 'Thank you. At about six weeks, we\'ll schedule a confirmation of pregnancy visit. This includes a dating ultrasound followed by a provider appointment on the same day, so you\'ll be at our main office which has the ultrasound equipment. Let me find a good time.', delayMs: 2800 },
      { speaker: 'patient', text: 'Oh, that\'s both on the same day? That\'s convenient.', delayMs: 1400 },
      { speaker: 'agent', text: 'Yes, we\'ll schedule the ultrasound first, then your appointment with Dr. Chen about 30 minutes after so she can review the results with you. I have an opening tomorrow — ultrasound at 8 AM, then Dr. Chen at 9 AM. Would that work?', delayMs: 2600 },
      { speaker: 'patient', text: 'Tomorrow works great. Let\'s do it!', delayMs: 1000 },
      { speaker: 'agent', text: 'You\'re all set. Tomorrow morning at 8 AM for your ultrasound, then 9 AM with Dr. Chen, both at Women\'s Health Center Main. Please arrive 15 minutes early and bring your insurance card. Congratulations again!', delayMs: 2200 },
    ],
    stateUpdates: [
      {
        atLineIndex: 1,
        callerStatePatch: {
          intent: 'pregnancy_confirm',
          isPregnant: true,
        },
        reasoningPatch: {
          selectionRationale: 'Patient reporting positive home pregnancy test — scheduling confirmation visit.',
          missingInfo: ['Patient type', 'LMP date', 'Provider preference'],
        },
      },
      {
        atLineIndex: 3,
        callerStatePatch: {
          patientType: 'established',
          preferredProviderId: 'dr-chen',
        },
        reasoningPatch: {
          missingInfo: ['LMP date'],
        },
      },
      {
        atLineIndex: 5,
        callerStatePatch: {
          lmpDate: '2026-02-05',
          gestationalWeeks: 6,
          needsUltrasound: true,
        },
        reasoningPatch: {
          selectionRationale: 'LMP ~6 weeks ago. Confirmation of pregnancy visit requires dating ultrasound + provider follow-up (double-resource scheduling).',
          doubleResourceNeeded: true,
          doubleResourceReason: 'Confirmation of pregnancy requires dating ultrasound before provider consultation',
          missingInfo: [],
          timingRule: 'Pregnancy confirmation typically scheduled at 6–8 weeks gestation',
        },
      },
    ],
  },

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SCENARIO 4: Same-Day Request — Provider Fallback
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: 'same-day-fallback',
    name: 'Same-Day Request (NP Fallback)',
    description: 'Patient needs same-day visit — no MD available, NP offered instead',
    icon: '',
    transcript: [
      { speaker: 'agent', text: 'Thank you for calling Women\'s Health Center. This is the scheduling assistant. How can I help you today?', delayMs: 800 },
      { speaker: 'patient', text: 'Hi, I\'m hoping to get seen today if possible. I\'ve been having some pelvic discomfort and a burning sensation when I urinate since yesterday.', delayMs: 2400 },
      { speaker: 'agent', text: 'I\'m sorry you\'re dealing with that. Let me see what we can do. Are you an established patient with us?', delayMs: 1600 },
      { speaker: 'patient', text: 'Yes, I usually see Dr. Martinez.', delayMs: 1200 },
      { speaker: 'agent', text: 'I understand you\'d like to be seen today. Unfortunately, Dr. Martinez doesn\'t have any openings today. However, our nurse practitioner Rebecca Johnson has availability this afternoon. She\'s very experienced with these types of visits. Would you like me to look at her schedule?', delayMs: 2800 },
      { speaker: 'patient', text: 'Is she qualified to handle this? I was hoping for a doctor.', delayMs: 1600 },
      { speaker: 'agent', text: 'Absolutely. Rebecca is a board-certified nurse practitioner who regularly handles urgent GYN visits including UTI symptoms and pelvic concerns. If she determines you need to follow up with Dr. Martinez, she can arrange that too.', delayMs: 2600 },
      { speaker: 'patient', text: 'Okay, that sounds fine. What times are available?', delayMs: 1200 },
      { speaker: 'agent', text: 'I have 2:30 PM and 4:00 PM today at the main office. Which would you prefer?', delayMs: 1600 },
      { speaker: 'patient', text: '2:30 works for me.', delayMs: 1000 },
      { speaker: 'agent', text: 'You\'re booked for today at 2:30 PM with Rebecca Johnson, NP, at Women\'s Health Center Main. Please arrive 10 minutes early. I hope you feel better soon!', delayMs: 1800 },
    ],
    stateUpdates: [
      {
        atLineIndex: 1,
        callerStatePatch: {
          intent: 'problem_visit',
          requestedTimeframe: 'same_day',
          additionalConcerns: ['pelvic discomfort', 'urinary symptoms'],
          urgencyLevel: 'urgent',
        },
        reasoningPatch: {
          selectionRationale: 'Same-day problem visit requested for urinary/pelvic symptoms.',
          missingInfo: ['Patient type', 'Provider preference'],
        },
      },
      {
        atLineIndex: 3,
        callerStatePatch: {
          patientType: 'established',
          preferredProviderId: 'dr-martinez',
        },
        reasoningPatch: {
          selectionRationale: 'Same-day visit requested. Preferred provider (Dr. Martinez, MD) does not allow same-day scheduling. Checking NP/CNM availability...',
          missingInfo: [],
          timingRule: 'Same-day MD scheduling restricted — NP/CNM available for urgent follow-up',
        },
      },
      {
        atLineIndex: 4,
        callerStatePatch: {},
        reasoningPatch: {
          selectionRationale: 'No MD slots available today (same-day physician scheduling restricted). NP Rebecca Johnson has same-day availability. Offering NP as fallback for urgent concern.',
          missingInfo: [],
        },
      },
    ],
  },

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SCENARIO 5: Billing / Non-Scheduling Transfer
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: 'billing-transfer',
    name: 'Billing Question Transfer',
    description: 'Patient calls about a bill — agent routes to billing department',
    icon: '',
    transcript: [
      { speaker: 'agent', text: 'Thank you for calling Women\'s Health Center. This is the scheduling assistant. How can I help you today?', delayMs: 800 },
      { speaker: 'patient', text: 'Hi, I got a bill in the mail and I have a question about one of the charges. My insurance was supposed to cover my annual exam.', delayMs: 2200 },
      { speaker: 'agent', text: 'I understand — billing questions can be frustrating. I\'m the scheduling assistant, so I can\'t access billing details directly, but I can transfer you to our billing department who can review your account and help sort that out.', delayMs: 2400 },
      { speaker: 'patient', text: 'Okay, that would be helpful. Thank you.', delayMs: 1200 },
      { speaker: 'agent', text: 'You\'re welcome. I\'m transferring you now to our billing team. They should be able to pull up your account right away. Is there anything else before I transfer?', delayMs: 1800 },
      { speaker: 'patient', text: 'No, that\'s all. Thanks!', delayMs: 800 },
      { speaker: 'agent', text: 'My pleasure. Transferring you now. Have a great day!', delayMs: 1200 },
    ],
    stateUpdates: [
      {
        atLineIndex: 1,
        callerStatePatch: {
          intent: 'billing',
          patientType: 'established',
        },
        reasoningPatch: {
          selectionRationale: 'Non-scheduling request detected — billing question. Routing to billing department.',
          escalationOverride: false,
          missingInfo: [],
        },
      },
    ],
  },
];
