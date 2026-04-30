import { createActionModel } from "@/models/action.model";
import { TRAIT_ACTION_MAP } from "@/services/action.constants";

export const isValidTraitScore = (score) =>
  typeof score === "number" && Number.isFinite(score);

export const buildRecommendedAction = (trait = '', score = 0) => {
  if (!TRAIT_ACTION_MAP[trait] || !isValidTraitScore(score) || score >= 10) {
    return null;
  }

  const { title, description } = TRAIT_ACTION_MAP[trait];

  return createActionModel({
    relatedTrait: trait,
    title,
    description,
  });
};
