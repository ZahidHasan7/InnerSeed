import { db } from '@/config/firebase';

import { createTraitStateModel } from '@/models/traitState.model';

const COLLECTION_NAME = 'children';
const TRAIT_STATES_COLLECTION = 'trait_states';

export const getChildProfile = async (childId = '') => {
  if (!childId) return null;

  try {
    console.log(`[REPO] Fetching child profile for ${childId}`);
    const docRef = db.collection(COLLECTION_NAME).doc(childId);
    const docSnap = await docRef.get();
    
    if (!docSnap.exists) {
      console.log(`[REPO] Child profile ${childId} not found`);
      return null;
    }
    
    const childData = { id: docSnap.id, ...docSnap.data() };
    console.log(`[REPO] Found child profile for ${childId}:`, JSON.stringify(childData));
    return childData;
  } catch (error) {
    console.error('[REPO] Error fetching child profile:', error);
    // Return null instead of throwing to prevent 500 errors
    return null;
  }
};

export const updateChildTraitScores = async (childId = '', observationId = '', traitDeltas = []) => {
  if (!childId || !Array.isArray(traitDeltas)) {
    return false;
  }

  try {
    const docRef = db.collection(COLLECTION_NAME).doc(childId);
    
    await db.runTransaction(async (transaction) => {
      const docSnap = await transaction.get(docRef);
      
      const currentData = docSnap.exists ? docSnap.data() : { traits: {} };
      const currentTraits = currentData.traits ?? {};
      
      const newTraits = { ...currentTraits };
      
      traitDeltas.forEach(({ trait, delta }) => {
        const currentScore = newTraits[trait] ?? 0;
        const newScore = currentScore + delta;
        newTraits[trait] = newScore;
        
        // Log the history directly in the transaction for consistency
        const stateRef = db.collection(TRAIT_STATES_COLLECTION).doc();
        const statePayload = createTraitStateModel({
          childId,
          observationId,
          trait,
          delta,
          newTotalScore: newScore
        });
        transaction.set(stateRef, statePayload);
      });
      
      const payload = {
        traits: newTraits,
        updatedAt: new Date().toISOString()
      };

      if (!docSnap.exists) {
        payload.createdAt = new Date().toISOString();
        transaction.set(docRef, payload);
      } else {
        transaction.update(docRef, payload);
      }
    });

    return true;
  } catch (error) {
    console.error('Error updating trait scores:', error);
    throw new Error(`Database operation failed: ${error.message}`);
  }
};

export const getTraitStatesByChild = async (childId = '', limit = 100) => {
  if (!childId) return [];

  try {
    console.log(`[REPO] Fetching trait states for child ${childId}`);
    const snapshot = await db.collection(TRAIT_STATES_COLLECTION)
      .where('childId', '==', childId)
      .get();
      
    const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    console.log(`[REPO] Found ${docs.length} trait state documents for child ${childId}`);
    docs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    return docs.slice(0, limit);
  } catch (error) {
    console.error('[REPO] Error fetching trait states:', error);
    // Return empty array instead of throwing to prevent 500 errors
    return [];
  }
};

export const createChildProfile = async (profileData = {}) => {
  if (!profileData || typeof profileData !== 'object') {
    throw new Error('Invalid profile data');
  }

  try {
    const docRef = db.collection(COLLECTION_NAME).doc();
    const data = {
      ...profileData,
      traits: {},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await docRef.set(data);
    return { id: docRef.id, ...data };
  } catch (error) {
    console.error('Error creating child profile:', error);
    throw new Error('Database operation failed');
  }
};
