import sharp from "sharp";
import { analyzeImage, analyzePDF } from "./openai";
import { extractVideoFrame } from "./video-processor";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

export async function processImage(buffer: Buffer): Promise<string> {
  const processedImage = await sharp(buffer)
    .resize(2048, 2048, { fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 90 })
    .toBuffer();
  
  const base64Image = processedImage.toString("base64");
  return await analyzeImage(base64Image);
}

export async function processPDF(buffer: Buffer): Promise<string> {
  try {
    const data = await pdfParse(buffer);
    const text = data.text;
    
    if (!text || text.trim().length === 0) {
      throw new Error("PDF contains no extractable text");
    }
    
    return await analyzePDF(text);
  } catch (error) {
    throw new Error(`Failed to process PDF: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

export async function processVideo(fileName: string, fileSize: number, buffer: Buffer): Promise<string> {
  try {
    const frameBuffer = await extractVideoFrame(buffer);
    
    const processedFrame = await sharp(frameBuffer)
      .resize(2048, 2048, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 90 })
      .toBuffer();
    
    const base64Frame = processedFrame.toString("base64");
    
    const analysis = await analyzeImage(base64Frame);
    
    return `Video Analysis (based on mid-point frame from ${fileName}):\n\n${analysis}\n\nNote: This analysis is based on a representative frame extracted from the video. Full multi-frame temporal analysis is planned for future updates.`;
  } catch (error) {
    console.error("Video frame extraction failed:", error);
    throw new Error(`Failed to process video: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}
