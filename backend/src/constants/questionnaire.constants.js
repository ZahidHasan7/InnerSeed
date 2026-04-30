import { TRAIT_LABELS } from '@/enums/trait.enum';

export const QUESTIONS = [
  {
    id: 'q1',
    text: 'My child comforted a friend or sibling who was upset.',
    traits: [TRAIT_LABELS.EMPATHY, TRAIT_LABELS.COMPASSION],
  },
  {
    id: 'q2',
    text: 'My child shared a toy, food, or their time willingly.',
    traits: [TRAIT_LABELS.SHARING, TRAIT_LABELS.KINDNESS],
  },
  {
    id: 'q3',
    text: 'My child told the truth even when it was difficult.',
    traits: [TRAIT_LABELS.HONESTY, TRAIT_LABELS.INTEGRITY],
  },
  {
    id: 'q4',
    text: 'My child followed a rule without being reminded.',
    traits: [TRAIT_LABELS.SELF_CONTROL, TRAIT_LABELS.RESPONSIBILITY],
  },
  {
    id: 'q5',
    text: 'My child waited patiently for their turn.',
    traits: [TRAIT_LABELS.PATIENCE, TRAIT_LABELS.SELF_CONTROL],
  },
  {
    id: 'q6',
    text: 'My child listened carefully while someone else spoke.',
    traits: [TRAIT_LABELS.LISTENING, TRAIT_LABELS.RESPECT],
  },
  {
    id: 'q7',
    text: 'My child tried again after making a mistake.',
    traits: [TRAIT_LABELS.RESILIENCE, TRAIT_LABELS.OPTIMISM],
  },
  {
    id: 'q8',
    text: 'My child helped with a task at home or at school.',
    traits: [TRAIT_LABELS.HELPFULNESS, TRAIT_LABELS.COOPERATION],
  },
  {
    id: 'q9',
    text: 'My child welcomed someone who was left out.',
    traits: [TRAIT_LABELS.INCLUSIVITY, TRAIT_LABELS.FAIRNESS],
  },
  {
    id: 'q10',
    text: 'My child said thank you or expressed appreciation.',
    traits: [TRAIT_LABELS.GRATITUDE, TRAIT_LABELS.ETIQUETTE],
  },
];

export const LIKERT_DELTA_MAP = {
  5: 2,
  4: 1,
  3: 0,
  2: -1,
  1: -2,
};

export const LIKERT_LABELS = {
  1: 'Never',
  2: 'Rarely',
  3: 'Sometimes',
  4: 'Often',
  5: 'Always',
};
