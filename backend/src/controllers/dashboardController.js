import { getChildProfile } from '@/repositories/childRepository';
import { generateChildInsights } from '@/services/insight.service';
import { getRecommendedActions } from '@/services/action.service';
import { successResponse, errorResponse } from '@/utils/response';

export const getChildGrowthSummary = async (req, res) => {
  try {
    const { childId } = req.params || {};

    if (!childId) {
      return errorResponse(res, 'childId is required', 400);
    }

    const child = await getChildProfile(childId);
    if (!child) {
      return errorResponse(res, 'Child profile not found', 404);
    }

    const insights = await generateChildInsights(childId);
    const actions = getRecommendedActions(child.traits || {});

    return successResponse(res, {
      child,
      insights,
      actions
    }, 'Growth summary retrieved successfully');

  } catch (error) {
    console.error('Error fetching growth summary:', error);
    return errorResponse(res, 'Internal server error fetching growth summary', 500);
  }
};
