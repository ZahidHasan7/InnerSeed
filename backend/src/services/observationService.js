import { inferTraitsFromText } from '@/services/aiService';
import { getImpactfulTraitDeltas } from '@/services/scoringService';
import { updateChildTraitScores, getChildProfile } from '@/repositories/childRepository';
import { saveObservation } from '@/repositories/observationRepository';
import { generateQuestionnaireSummary } from '@/services/geminiService';

export const processNewObservation = async (childId = '', text = '') => {
  if (!childId || !text || typeof text !== 'string') {
    return { success: false, message: 'Invalid observation payload' };
  }

  try {
    const traitPredictions = await inferTraitsFromText(text);
    const impactfulDeltas = getImpactfulTraitDeltas(traitPredictions);

    const savedObservation = await saveObservation(childId, text, traitPredictions, impactfulDeltas);

    await updateChildTraitScores(childId, savedObservation.id, impactfulDeltas);

    // AI-Powered Summary (Gemini)
    const child = await getChildProfile(childId);
    const summary = await generateQuestionnaireSummary(child?.name || 'Your child', impactfulDeltas);

    return { 
      success: true, 
      observationId: savedObservation.id, 
      impactfulDeltas,
      summary
    };

  } catch (error) {
    console.error('Pipeline failed observing behavior:', error);
    
    return { 
      success: false, 
      message: `Failed to process observation due to an internal error: ${error.message}` 
    };
  }
};
