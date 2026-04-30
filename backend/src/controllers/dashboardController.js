import { getChildProfile } from "@/repositories/childRepository";
import { getObservationsByChild } from "@/repositories/observationRepository";
import { generateChildInsights } from "@/services/insight.service";
import { getRecommendedActions } from "@/services/action.service";
import { successResponse, errorResponse } from "@/utils/response";
import { generateComprehensiveSummary } from "@/services/geminiService";

export const getChildGrowthSummary = async (req, res) => {
  try {
    const { childId } = req.params || {};

    console.log(`[DASHBOARD] Request for child ${childId}`);

    if (!childId) {
      return errorResponse(res, "childId is required", 400);
    }

    console.log(`[DASHBOARD] Fetching child profile for ${childId}`);
    const child = await getChildProfile(childId);
    if (!child) {
      console.log(`[DASHBOARD] Child ${childId} not found, returning empty response`);
      return successResponse(res, {
        child: { id: childId, traits: {} },
        insights: [],
        actions: []
      }, 'Child profile not found - no data available yet');
    }

    console.log(`[DASHBOARD] Generating insights for ${childId}`);
    const insights = await generateChildInsights(
      childId,
      child.name || "Your child",
    );

    console.log(`[DASHBOARD] Getting recommended actions for ${childId}`);
    const childTraits = child.traits || {};
    console.log(`[DASHBOARD] Child traits:`, JSON.stringify(childTraits));
    const actions = getRecommendedActions(childTraits);
    console.log(`[DASHBOARD] Generated ${actions.length} actions`);

    console.log(`[DASHBOARD] Successfully generated response for ${childId}`);
    return successResponse(
      res,
      {
        child,
        insights,
        actions,
      },
      "Growth summary retrieved successfully",
    );
  } catch (error) {
    console.error("[DASHBOARD] Error fetching growth summary:", error);
    return errorResponse(
      res,
      "Internal server error fetching growth summary",
      500,
    );
  }
};

export const getChildAIInsight = async (req, res) => {
  try {
    const { childId } = req.params || {};

    if (!childId) {
      return errorResponse(res, "childId is required", 400);
    }

    const child = await getChildProfile(childId);
    if (!child) {
      return errorResponse(res, "Child profile not found", 404);
    }

    // 1. Fetch latest observation for "Recent Context"
    const observations = await getObservationsByChild(childId, 1);
    const lastObservation = observations[0] || {};
    const recentDeltas = lastObservation.impactfulDeltas || [];

    // 2. Fetch longitudinal trends
    const insights = await generateChildInsights(
      childId,
      child.name || "Your child",
    );

    // 3. Generate summary with BOTH total traits and recent deltas to avoid contradictions
    const summary = await generateComprehensiveSummary(
      child.name || "Your child",
      child.traits || {},
      insights,
      recentDeltas,
    );

    return successResponse(
      res,
      { summary },
      "AI Insight generated successfully",
    );
  } catch (error) {
    console.error("Error generating AI insight:", error);
    return errorResponse(
      res,
      "Internal server error generating AI insight",
      500,
    );
  }
};
