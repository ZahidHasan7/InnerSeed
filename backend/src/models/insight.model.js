import { INSIGHT_TYPES } from "@/enums/insight.enum";

export const createInsightModel = (data = {}) => ({
  id: data.id ?? null,
  childId: data.childId ?? null,
  trait: data.trait ?? null,
  type: data.type ?? INSIGHT_TYPES.STABLE,
  message: data.message ?? "",
  velocity: data.velocity ?? 0,
  detectedAt: data.detectedAt ?? new Date().toISOString(),
});
