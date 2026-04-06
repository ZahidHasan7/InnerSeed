export const createTraitStateModel = (data = {}) => ({
  id: data.id ?? null,
  childId: data.childId ?? null,
  observationId: data.observationId ?? null,
  trait: data.trait ?? null,
  delta: data.delta ?? 0,
  newTotalScore: data.newTotalScore ?? 0,
  timestamp: data.timestamp ?? new Date().toISOString(),
});
