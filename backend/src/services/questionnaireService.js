import { QUESTIONS, LIKERT_DELTA_MAP } from '@/constants/questionnaire.constants';
import { saveObservation } from '@/repositories/observationRepository';
import { updateChildTraitScores } from '@/repositories/childRepository';
import { inferTraitsFromText } from '@/services/aiService';
import { getImpactfulTraitDeltas } from '@/services/scoringService';
import { generateQuestionnaireSummary } from '@/services/geminiService';
import { getChildProfile } from '@/repositories/childRepository';

const buildTraitDeltaMap = (answers = []) => {
  const traitDeltaMap = {};

  answers.forEach(({ questionId = '', rating = 3 }) => {
    const question = QUESTIONS.find(q => q.id === questionId);
    if (!question) return;

    const delta = LIKERT_DELTA_MAP[rating] ?? 0;

    question.traits.forEach(trait => {
      const current = traitDeltaMap[trait] ?? 0;
      const accumulated = current + delta;
      traitDeltaMap[trait] = Math.max(-5, Math.min(5, accumulated));
    });
  });

  return traitDeltaMap;
};

const validateAnswers = (answers = []) => {
  if (!Array.isArray(answers) || answers.length === 0) return false;
  return answers.every(({ questionId, rating }) => {
    const hasValidId = typeof questionId === 'string' && questionId.length > 0;
    const hasValidRating = Number.isInteger(rating) && rating >= 1 && rating <= 5;
    return hasValidId && hasValidRating;
  });
};

export const processQuestionnaire = async (childId = '', answers = []) => {
  if (!childId) {
    return { success: false, message: 'childId is required' };
  }

  if (!validateAnswers(answers)) {
    return { success: false, message: 'Invalid answers payload. Each answer must have a questionId and rating (1–5).' };
  }

  try {
    
    const traitDeltaMap = buildTraitDeltaMap(answers);

     
    const confirmedBehaviors = answers
      .filter(a => a.rating > 3)
      .map(a => QUESTIONS.find(q => q.id === a.questionId)?.text)
      .filter(Boolean)
      .join('. ');

    let impactfulDeltas = Object.entries(traitDeltaMap)
      .filter(([, delta]) => delta !== 0)
      .map(([trait, delta]) => ({ trait, delta }));

    let traitProbabilities = [];

    if (confirmedBehaviors.length > 0) {
      console.log(`🤖 [Questionnaire] Analyzing behaviors with ML: "${confirmedBehaviors}"`);
      const mlPredictions = await inferTraitsFromText(confirmedBehaviors);
      const mlDeltas = getImpactfulTraitDeltas(mlPredictions);

      
      const mergedMap = { ...traitDeltaMap };
      mlDeltas.forEach(({ trait, delta }) => {
        mergedMap[trait] = (mergedMap[trait] || 0) + delta;
      });

      impactfulDeltas = Object.entries(mergedMap)
        .filter(([, delta]) => delta !== 0)
        .map(([trait, delta]) => ({ 
          trait, 
          
          delta: Math.max(-5, Math.min(5, delta)) 
        }));
      
      traitProbabilities = mlPredictions;
    }

    const observationText = `[Questionnaire] ${answers.length} behaviors reviewed.`;

    const savedObservation = await saveObservation(
      childId,
      observationText,
      traitProbabilities,
      impactfulDeltas,
    );

    await updateChildTraitScores(childId, savedObservation.id, impactfulDeltas);

    
    const child = await getChildProfile(childId);
    const summary = await generateQuestionnaireSummary(child?.name || 'Your child', impactfulDeltas);

    return {
      success: true,
      observationId: savedObservation.id,
      impactfulDeltas,
      summary,
    };
  } catch (error) {
    console.error('Questionnaire pipeline failed:', error);
    return {
      success: false,
      message: `Failed to process questionnaire: ${error.message}`,
    };
  }
};