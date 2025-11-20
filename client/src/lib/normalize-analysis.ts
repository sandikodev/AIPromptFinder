import type { Analysis } from "@shared/schema";
import { z } from "zod";

const rawAnalysisSchema = z.object({
  id: z.string(),
  fileName: z.string(),
  fileType: z.string(),
  fileSize: z.string(),
  timestamp: z.string().or(z.date()).transform((val) => {
    if (val instanceof Date) return val;
    const date = new Date(val);
    if (isNaN(date.getTime())) {
      console.error("Invalid timestamp received:", val);
      return new Date();
    }
    return date;
  }),
  summary: z.string(),
  prompts: z.record(z.string()),
});

export function normalizeAnalysis(raw: any): Analysis {
  try {
    const parsed = rawAnalysisSchema.parse(raw);
    return parsed as Analysis;
  } catch (error) {
    console.error("Failed to normalize analysis:", error, raw);
    return {
      ...raw,
      timestamp: new Date(raw.timestamp || Date.now()),
      prompts: raw.prompts || {},
    } as Analysis;
  }
}

export function normalizeAnalyses(rawList: any[]): Analysis[] {
  return rawList.map(normalizeAnalysis);
}
