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

export const getObservationsByChild = async (childId = '', limit = 50) => {
  if (!childId) return [];

  try {
    const snapshot = await db.collection(COLLECTION_NAME)
      .where('childId', '==', childId)
      .orderBy('timestamp', 'desc')
      .limit(limit)
      .get();

    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Error fetching child observations:', error);
    throw new Error(`Database operation failed: ${error.message}`);
  }
};
