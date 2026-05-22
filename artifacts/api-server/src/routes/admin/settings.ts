import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { Admin } from "../../models/Admin";
import { requireAuth, type AuthRequest } from "../../middlewares/auth";
import { logger } from "../../lib/logger";

const router: IRouter = Router();

router.post(
  "/auth/change-password",
  requireAuth,
  async (req: AuthRequest, res): Promise<void> => {
    const { currentPassword, newPassword } = req.body as {
      currentPassword?: string;
      newPassword?: string;
    };

    if (!currentPassword || !newPassword) {
      res.status(400).json({ error: "currentPassword and newPassword are required" });
      return;
    }
    if (newPassword.length < 6) {
      res.status(400).json({ error: "newPassword must be at least 6 characters" });
      return;
    }

    const admin = await Admin.findById(req.adminId).catch(() => null);
    if (!admin) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const valid = await bcrypt.compare(currentPassword, admin.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "Current password is incorrect" });
      return;
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    admin.passwordHash = passwordHash;
    await admin.save();

    logger.info({ adminId: req.adminId }, "Admin password changed");
    res.json({ success: true });
  }
);

export default router;
