import { buildRecommendedAction } from '@/services/action.utils';

export const getRecommendedActions = (traits = {}) => {
  if (!traits || typeof traits !== 'object' || Array.isArray(traits)) {
    return [];
  }

  return Object.entries(traits)
    .map(([trait, score]) => buildRecommendedAction(trait, score))
    .filter(Boolean);
};
