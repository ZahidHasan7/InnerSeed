import { processNewObservation } from '@/services/observationService';
import { successResponse, errorResponse } from '@/utils/response';
 
export const createObservation = async (req, res) => {
  try {
    const { childId, text } = req.body || {};

    if (!childId || !text) {
      return errorResponse(res, 'childId and text are required fields.', 400);
    }

    const { success, observationId, impactfulDeltas, summary, message } = await processNewObservation(childId, text);

    if (!success) {
      return errorResponse(res, message || 'Failed to process observation', 500);
    }

    return successResponse(res, { observationId, impactfulDeltas, summary }, 'Observation recorded successfully');
  } catch (error) {
    console.error('Controller boundary caught error:', error);
    return errorResponse(res, 'Internal server error processing observation', 500);
  }
};
