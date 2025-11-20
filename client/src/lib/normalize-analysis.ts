import type { Analysis } from "@shared/schema";
import { z } from "zod";

const rawAnalysisSchema = z.object({
  id: z.string().min(1),
  fileName: z.string().min(1),
  fileType: z.string().min(1),
  fileSize: z.string().min(1),
  timestamp: z.union([
    z.string().transform((val) => {
      const date = new Date(val);
      if (isNaN(date.getTime())) {
        throw new Error(`Invalid ISO timestamp: ${val}`);
      }
      return date;
    }),
    z.date(),
  ]),
  summary: z.string().min(1),
  prompts: z.record(z.string().min(1)),
});

export function normalizeAnalysis(raw: any): Analysis {
  const result = rawAnalysisSchema.safeParse(raw);
  
  if (!result.success) {
    console.error("Failed to parse analysis data:", result.error, raw);
    throw new Error(`Invalid analysis data: ${result.error.message}`);
  }
  
  return result.data as Analysis;
}

export function normalizeAnalyses(rawList: any[]): Analysis[] {
  const normalized: Analysis[] = [];
  
  for (const raw of rawList) {
    try {
      normalized.push(normalizeAnalysis(raw));
    } catch (error) {
      console.error("Skipping malformed analysis entry:", error, raw);
    }
  }
  
  return normalized;
}
