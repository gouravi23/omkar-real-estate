import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, adminsTable } from "@workspace/db";
import {
  AdminLoginBody,
  AdminLoginResponse,
  GetAdminMeResponse,
} from "@workspace/api-zod";
import { requireAuth, signToken, type AuthRequest } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { email, password } = parsed.data;
  const [admin] = await db
    .select()
    .from(adminsTable)
    .where(eq(adminsTable.email, email));

  if (!admin) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const valid = await bcrypt.compare(password, admin.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const token = signToken({ id: admin.id, email: admin.email, role: admin.role });

  const response = AdminLoginResponse.parse({
    token,
    admin: { id: String(admin.id), email: admin.email, role: admin.role },
  });
  res.json(response);
});

router.post("/auth/logout", (_req, res): void => {
  res.json({ success: true });
});

router.get(
  "/auth/me",
  requireAuth,
  async (req: AuthRequest, res): Promise<void> => {
    const adminId = req.adminId;
    if (!adminId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    const [admin] = await db
      .select()
      .from(adminsTable)
      .where(eq(adminsTable.id, adminId));

    if (!admin) {
      res.status(401).json({ error: "Admin not found" });
      return;
    }

    const response = GetAdminMeResponse.parse({
      id: String(admin.id),
      email: admin.email,
      role: admin.role,
    });
    res.json(response);
  }
);

export default router;
