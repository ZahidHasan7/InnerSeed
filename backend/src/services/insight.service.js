import { getTraitStatesByChild } from "@/repositories/childRepository";
import { createInsightModel } from "@/models/insight.model";
import { INSIGHT_TYPES } from "@/enums/insight.enum";

export const generateChildInsights = async (childId = "") => {
  if (!childId) return [];

  try {
    const traitStates = await getTraitStatesByChild(childId, 100);

    if (traitStates.length < 2) {
      return [];
    }

    const traitAggregates = {};

    traitStates.forEach(({ trait, delta }) => {
      if (!traitAggregates[trait]) {
        traitAggregates[trait] = { totalDelta: 0, count: 0 };
      }
      traitAggregates[trait].totalDelta += delta;
      traitAggregates[trait].count += 1;
    });

    const insights = Object.entries(traitAggregates).map(([trait, data]) => {
      const { totalDelta } = data;

      let type = INSIGHT_TYPES.STABLE;
      let message = `${trait} remains consistent.`;

      if (totalDelta > 2) {
        type = INSIGHT_TYPES.IMPROVING;
        message = `${trait} is showing significant positive growth!`;
      } else if (totalDelta < -1) {
        type = INSIGHT_TYPES.REGRESSING;
        message = `${trait} might need some extra focus and support.`;
      }

      return createInsightModel({
        childId,
        trait,
        type,
        message,
        velocity: totalDelta,
      });
    });

    return insights;
  } catch (error) {
    console.error("Error generating insights:", error);
    return [];
  }
};
