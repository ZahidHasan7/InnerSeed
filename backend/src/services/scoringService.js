export const calculateScoreDelta = (probability = 0) => {
  if (typeof probability !== 'number' || isNaN(probability)) {
    return 0;
  }
  if (probability >= 0.8) {
    return 2;
  }
  if (probability >= 0.5) {
    return 1;
  }
  if (probability < 0.3) {
    return -1;
  }
  return 0;
};
export const getImpactfulTraitDeltas = (traitPredictions = []) => {
  if (!Array.isArray(traitPredictions) || traitPredictions.length === 0) {
    return [];
  }
  const impactfulDeltas = [];

  traitPredictions.forEach((prediction) => {
    const { trait, probability } = prediction || {};
    
    if (!trait || probability === undefined) return;

    const delta = calculateScoreDelta(probability);
 
    if (delta !== 0) {
      impactfulDeltas.push({ trait, delta });
    }
  });

  return impactfulDeltas;
};
