export const createChildModel = (data = {}) => ({
  id: data.id ?? null,
  name: data.name ?? 'Unknown',
  age: data.age ?? 0,
  traits: data.traits ?? {},
  metadata: data.metadata ?? {},
  createdAt: data.createdAt ?? new Date().toISOString(),
  updatedAt: data.updatedAt ?? new Date().toISOString(),
});
