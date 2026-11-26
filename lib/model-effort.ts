export const effortLevels = ["none", "low", "medium", "high", "xhigh"] as const;
export type Effort = (typeof effortLevels)[number];
export const effortLabels: Record<Effort, string> = {
  none: "None", low: "Low", medium: "Medium", high: "High", xhigh: "Extra-high",
};

export interface ModelVariants { levels: Effort[]; preferred?: Effort }

export function readModelVariants(raw: unknown): Record<string, ModelVariants> {
  const result: Record<string, ModelVariants> = Object.create(null);
  const rows = Array.isArray(raw) ? raw : (raw as { models?: unknown } | null)?.models;
  if (!Array.isArray(rows)) return result;
  for (const row of rows) {
    const id = row?.slug ?? row?.id;
    if (typeof id !== "string" || !Array.isArray(row.supported_reasoning_levels)) continue;
    const reported = row.supported_reasoning_levels.map((v: unknown) =>
      typeof v === "object" && v && "effort" in v ? v.effort : v);
    const levels = effortLevels.filter((level) => reported.includes(level));
    if (levels.length) result[id] = { levels, preferred: levels.find((v) => v === row.default_reasoning_level) };
  }
  return result;
}
