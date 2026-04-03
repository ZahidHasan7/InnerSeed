import { db } from '@/config/firebase';

const COLLECTION_NAME = 'children';

export const getChildProfile = async (childId = '') => {
  if (!childId) return null;

  try {
    const docRef = db.collection(COLLECTION_NAME).doc(childId);
    const docSnap = await docRef.get();
    
    if (!docSnap.exists) {
      return null;
    }
    
    return { id: docSnap.id, ...docSnap.data() };
  } catch (error) {
    console.error('Error fetching child profile:', error);
    throw new Error('Database operation failed');
  }
};

export const updateChildTraitScores = async (childId = '', traitDeltas = []) => {
  if (!childId || !Array.isArray(traitDeltas) || traitDeltas.length === 0) {
    return false;
  }

  try {
    const docRef = db.collection(COLLECTION_NAME).doc(childId);
    
    await db.runTransaction(async (transaction) => {
      const docSnap = await transaction.get(docRef);
      
      const currentData = docSnap.exists ? docSnap.data() : { traits: {} };
      const currentTraits = currentData.traits || {};
      
      const newTraits = { ...currentTraits };
      
      traitDeltas.forEach(({ trait, delta }) => {
        newTraits[trait] = (newTraits[trait] || 0) + delta;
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
