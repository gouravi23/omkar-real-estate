import { Router, type IRouter } from "express";
import multer from "multer";
import { requireAuth } from "../../middlewares/auth";
import { logger } from "../../lib/logger";
import fs from "fs";
import path from "path";
import crypto from "crypto";

const router: IRouter = Router();

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

const videoUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 200 * 1024 * 1024 },
});

function getUploadsDir() {
  const dir = path.join(process.cwd(), "uploads");
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function buildFileUrl(filename: string): string {
  const base = process.env.REPLIT_DEV_DOMAIN
    ? `https://${process.env.REPLIT_DEV_DOMAIN}`
    : `http://localhost:${process.env.PORT ?? 8080}`;
  return `${base}/api/uploads/${filename}`;
}

router.post(
  "/admin/upload",
  requireAuth,
  imageUpload.single("file"),
  async (req, res): Promise<void> => {
    if (!req.file) {
      res.status(400).json({ error: "No file provided" });
      return;
    }

    if (!req.file.mimetype.startsWith("image/")) {
      res.status(400).json({ error: "Only image files are allowed on this endpoint" });
      return;
    }

    try {
      const ext = path.extname(req.file.originalname) || ".jpg";
      const filename = `${crypto.randomUUID()}${ext}`;
      fs.writeFileSync(path.join(getUploadsDir(), filename), req.file.buffer);
      res.json({ url: buildFileUrl(filename), publicId: filename });
    } catch (err) {
      logger.error({ err }, "Image upload failed");
      res.status(500).json({ error: "Upload failed" });
    }
  }
);

router.post(
  "/admin/upload/video",
  requireAuth,
  videoUpload.single("file"),
  async (req, res): Promise<void> => {
    if (!req.file) {
      res.status(400).json({ error: "No file provided" });
      return;
    }

    const allowed = ["video/mp4", "video/quicktime", "video/webm", "video/x-msvideo", "video/mpeg"];
    if (!allowed.includes(req.file.mimetype)) {
      res.status(400).json({ error: "Unsupported video format. Use MP4, MOV, WEBM, or AVI." });
      return;
    }

    try {
      const ext = path.extname(req.file.originalname) || ".mp4";
      const filename = `${crypto.randomUUID()}${ext}`;
      fs.writeFileSync(path.join(getUploadsDir(), filename), req.file.buffer);
      res.json({ url: buildFileUrl(filename), publicId: filename });
    } catch (err) {
      logger.error({ err }, "Video upload failed");
      res.status(500).json({ error: "Upload failed" });
    }
  }
);

export default router;
