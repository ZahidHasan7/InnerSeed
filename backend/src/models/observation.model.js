export const createObservationModel = (data = {}) => ({
  id: data.id ?? null,
  childId: data.childId ?? null,
  text: data.text ?? '',
  traitPredictions: data.traitPredictions ?? [],
  impactfulDeltas: data.impactfulDeltas ?? [],
  timestamp: data.timestamp ?? new Date().toISOString(),
});
