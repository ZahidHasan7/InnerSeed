import { processQuestionnaire } from '@/services/questionnaireService';
import { QUESTIONS } from '@/constants/questionnaire.constants';
import { successResponse, errorResponse } from '@/utils/response';

export const getQuestions = (req, res) => {
  return successResponse(res, { questions: QUESTIONS }, 'Questions fetched successfully');
};

export const submitQuestionnaire = async (req = {}, res = {}) => {
  const { childId = '', answers = [] } = req.body ?? {};

  if (!childId) {
    return errorResponse(res, 'childId is required', 400);
  }

  if (!Array.isArray(answers) || answers.length === 0) {
    return errorResponse(res, 'answers array is required and must not be empty', 400);
  }

  const result = await processQuestionnaire(childId, answers);

  if (!result.success) {
    return errorResponse(res, result.message, 422);
  }

  return successResponse(res, {
    observationId: result.observationId,
    impactfulDeltas: result.impactfulDeltas,
    summary: result.summary,
  }, 'Questionnaire submitted successfully');
};
