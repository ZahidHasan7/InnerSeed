import { getTraitStatesByChild } from "@/repositories/childRepository";
import { createInsightModel } from "@/models/insight.model";
import { INSIGHT_TYPES } from "@/enums/insight.enum";
import { generateTraitInsightMessage } from "@/services/geminiService";

export const generateChildInsights = async (
  childId = "",
  childName = "your child",
) => {
  if (!childId) return [];

  try {
    console.log(`[INSIGHT] Generating insights for child ${childId}...`);
    const traitStates = await getTraitStatesByChild(childId, 100);
    console.log(
      `[INSIGHT] Found ${traitStates.length} trait states for child ${childId}`,
    );

    if (traitStates.length < 2) {
      console.log(
        `[INSIGHT] Not enough trait states to generate insights for ${childId}`,
      );
      return [];
    }

    const traitAggregates = {};
    traitStates.forEach(({ trait, delta }) => {
      if (!traitAggregates[trait]) {
        traitAggregates[trait] = { totalDelta: 0, count: 0, deltas: [] };
      }
      traitAggregates[trait].totalDelta += delta;
      traitAggregates[trait].count += 1;
      traitAggregates[trait].deltas.push(delta);
    });

    console.log(`[INSIGHT] Processing ${Object.keys(traitAggregates).length} trait aggregates for ${childId}`);

    const insights = await Promise.all(
      Object.entries(traitAggregates).map(async ([trait, data]) => {
        try {
          const { totalDelta, count, deltas } = data;
          const avgDelta = totalDelta / count;
          const recentTrend = deltas.slice(-5);  

          let type = INSIGHT_TYPES.STABLE;
          if (totalDelta > 2) type = INSIGHT_TYPES.IMPROVING;
          else if (totalDelta < -1) type = INSIGHT_TYPES.REGRESSING;

           
          const message = await generateTraitInsightMessage({
            childName,
            trait,
            type,
            totalDelta,
            avgDelta: avgDelta.toFixed(2),
            observationCount: count,
            recentTrend,
          });

          return createInsightModel({
            childId,
            trait,
            type,
            message,
            velocity: totalDelta,
          });
        } catch (error) {
          console.error(`Error generating insight for trait ${trait}:`, error);
          // Return a fallback insight if AI generation fails
          const { totalDelta, count } = data;
          let type = INSIGHT_TYPES.STABLE;
          if (totalDelta > 2) type = INSIGHT_TYPES.IMPROVING;
          else if (totalDelta < -1) type = INSIGHT_TYPES.REGRESSING;

          const fallbackMessage =
            type === INSIGHT_TYPES.IMPROVING
              ? `${childName}'s ${trait} has improved steadily (+${totalDelta} over ${count} sessions) — keep reinforcing this!`
              : type === INSIGHT_TYPES.REGRESSING
                ? `${childName}'s ${trait} has dipped recently (${totalDelta} over ${count} sessions) — some extra attention here would help.`
                : `${childName}'s ${trait} is holding steady across ${count} observations.`;

          return createInsightModel({
            childId,
            trait,
            type,
            message: fallbackMessage,
            velocity: totalDelta,
          });
        }
      }),
    );

    console.log(`[INSIGHT] Successfully generated ${insights.length} insights for ${childId}`);
    return insights;
  } catch (error) {
    console.error(`[INSIGHT] Critical error generating insights for ${childId}:`, error);
    // Return empty array instead of throwing to prevent 500 errors
    return [];
  }
};
