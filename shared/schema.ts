import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const analyses = pgTable("analyses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull(),
  fileSize: text("file_size").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  summary: text("summary").notNull(),
  prompts: jsonb("prompts").notNull().$type<Record<string, string>>(),
});

export const insertAnalysisSchema = createInsertSchema(analyses).omit({
  id: true,
  timestamp: true,
});

export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;
export type Analysis = typeof analyses.$inferSelect;

export const platformPromptSchema = z.object({
  chatgpt: z.string(),
  claude: z.string(),
  gemini: z.string(),
  canva: z.string(),
  googleflow: z.string(),
});

export type PlatformPrompts = z.infer<typeof platformPromptSchema>;
