import ffmpeg from "fluent-ffmpeg";
import ffmpegPath from "ffmpeg-static";
import { createRequire } from "module";
import * as fs from "fs";
import * as path from "path";

const require = createRequire(import.meta.url);
const tmp = require("tmp");

if (ffmpegPath) {
  ffmpeg.setFfmpegPath(ffmpegPath);
}

export async function extractVideoFrame(buffer: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const tmpInputFile = tmp.fileSync({ postfix: ".mp4" });
    const tmpOutputFile = tmp.fileSync({ postfix: ".jpg" });
    let frameBuffer: Buffer | null = null;

    const cleanup = () => {
      try {
        tmpInputFile.removeCallback();
      } catch (e) {
        // Ignore cleanup errors
      }
      try {
        tmpOutputFile.removeCallback();
      } catch (e) {
        // Ignore cleanup errors
      }
    };

    try {
      fs.writeFileSync(tmpInputFile.name, buffer);

      ffmpeg(tmpInputFile.name)
        .screenshots({
          timestamps: ["50%"],
          filename: path.basename(tmpOutputFile.name),
          folder: path.dirname(tmpOutputFile.name),
          size: "1920x1080",
        })
        .on("end", () => {
          try {
            frameBuffer = fs.readFileSync(tmpOutputFile.name);
            cleanup();
            resolve(frameBuffer);
          } catch (error) {
            cleanup();
            reject(error);
          }
        })
        .on("error", (err) => {
          cleanup();
          reject(err);
        });
    } catch (error) {
      cleanup();
      reject(error);
    }
  });
}
