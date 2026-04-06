export const createActionModel = (data = {}) => ({
  id: data.id ?? null,
  childId: data.childId ?? null,
  relatedTrait: data.relatedTrait ?? null,
  title: data.title ?? '',
  description: data.description ?? '',
  isCompleted: data.isCompleted ?? false,
  prescribedAt: data.prescribedAt ?? new Date().toISOString(),
});
