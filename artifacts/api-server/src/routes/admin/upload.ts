import { Router, type IRouter } from "express";
import multer from "multer";
import { requireAuth } from "../../middlewares/auth";
import { logger } from "../../lib/logger";
import fs from "fs";
import path from "path";
import crypto from "crypto";

const router: IRouter = Router();

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.post(
  "/admin/upload",
  requireAuth,
  upload.single("file"),
  async (req, res): Promise<void> => {
    if (!req.file) {
      res.status(400).json({ error: "No file provided" });
      return;
    }

    try {
      const uploadsDir = path.join(process.cwd(), "uploads");
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      const ext = path.extname(req.file.originalname) || ".jpg";
      const filename = `${crypto.randomUUID()}${ext}`;
      const filepath = path.join(uploadsDir, filename);

      fs.writeFileSync(filepath, req.file.buffer);

      const baseUrl = process.env.REPLIT_DEV_DOMAIN
        ? `https://${process.env.REPLIT_DEV_DOMAIN}`
        : `http://localhost:${process.env.PORT ?? 8080}`;

      res.json({ url: `${baseUrl}/api/uploads/${filename}`, publicId: filename });
    } catch (err) {
      logger.error({ err }, "Local upload failed");
      res.status(500).json({ error: "Upload failed" });
    }
  }
);

export default router;
