import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import { processImage, processPDF, processVideo, formatFileSize } from "./file-processor";
import { generatePrompts } from "./openai";
import { insertAnalysisSchema } from "@shared/schema";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "video/mp4",
      "video/quicktime",
      "application/pdf",
    ];
    
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only JPG, PNG, MP4, MOV, and PDF are allowed."));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/analyses", async (req, res) => {
    try {
      const analyses = await storage.getAllAnalyses();
      res.json(analyses);
    } catch (error) {
      console.error("Error fetching analyses:", error);
      res.status(500).json({ error: "Failed to fetch analyses" });
    }
  });

  app.get("/api/analyses/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const analysis = await storage.getAnalysis(id);
      
      if (!analysis) {
        return res.status(404).json({ error: "Analysis not found" });
      }
      
      res.json(analysis);
    } catch (error) {
      console.error("Error fetching analysis:", error);
      res.status(500).json({ error: "Failed to fetch analysis" });
    }
  });

  app.post("/api/analyze", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const file = req.file;
      const fileType = file.mimetype;
      const fileName = file.originalname;
      const fileSize = formatFileSize(file.size);

      let summary: string;

      if (fileType.startsWith("image/")) {
        summary = await processImage(file.buffer);
      } else if (fileType === "application/pdf") {
        summary = await processPDF(file.buffer);
      } else if (fileType.startsWith("video/")) {
        summary = await processVideo(fileName, file.size, file.buffer);
      } else {
        return res.status(400).json({ error: "Unsupported file type" });
      }

      const prompts = await generatePrompts(summary, fileType);

      const analysisData = {
        fileName,
        fileType,
        fileSize,
        summary,
        prompts,
      };

      const validatedData = insertAnalysisSchema.parse(analysisData);
      const analysis = await storage.createAnalysis(validatedData);

      res.json(analysis);
    } catch (error) {
      console.error("Error analyzing file:", error);
      
      if (error instanceof multer.MulterError) {
        if (error.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({ error: "File too large. Maximum size is 50MB." });
        }
      }
      
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to analyze file" 
      });
    }
  });

  app.delete("/api/analyses/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteAnalysis(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting analysis:", error);
      res.status(500).json({ error: "Failed to delete analysis" });
    }
  });

  app.delete("/api/analyses", async (req, res) => {
    try {
      await storage.clearHistory();
      res.json({ success: true });
    } catch (error) {
      console.error("Error clearing history:", error);
      res.status(500).json({ error: "Failed to clear history" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
