import { db } from '@/config/firebase';

const COLLECTION_NAME = 'observations';

export const saveObservation = async (childId = '', text = '', traitPredictions = [], impactfulDeltas = []) => {
  if (!childId || !text) {
    throw new Error('childId and text are strictly required');
  }

  try {
    const docRef = db.collection(COLLECTION_NAME).doc();
    
    const observationPayload = {
      childId,
      text,
      traitPredictions,
      impactfulDeltas,
      timestamp: new Date().toISOString(),
    };
    
    await docRef.set(observationPayload);
    
    return { id: docRef.id, ...observationPayload };
  } catch (error) {
    console.error('Error saving observation record:', error);
    throw new Error(`Database operation failed: ${error.message}`);
  }
};
