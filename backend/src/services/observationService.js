import { inferTraitsFromText } from '@/services/aiService';
import { getImpactfulTraitDeltas } from '@/services/scoringService';
import { updateChildTraitScores } from '@/repositories/childRepository';
import { saveObservation } from '@/repositories/observationRepository';

export const processNewObservation = async (childId = '', text = '') => {
  if (!childId || !text || typeof text !== 'string') {
    return { success: false, message: 'Invalid observation payload' };
  }

  try {
    const traitPredictions = await inferTraitsFromText(text);

    const impactfulDeltas = getImpactfulTraitDeltas(traitPredictions);

    const savedObservation = await saveObservation(childId, text, traitPredictions, impactfulDeltas);

    if (impactfulDeltas.length > 0) {
      await updateChildTraitScores(childId, impactfulDeltas);
    }

    return { 
      success: true, 
      observationId: savedObservation.id, 
      impactfulDeltas 
    };

  } catch (error) {
    console.error('Pipeline failed observing behavior:', error);
    
    return { 
      success: false, 
      message: `Failed to process observation due to an internal error: ${error.message}` 
    };
  }
};
