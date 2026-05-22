import { Router, type IRouter } from "express";
import { eq, and, count } from "drizzle-orm";
import { db, inquiriesTable } from "@workspace/db";
import {
  ListInquiriesQueryParams,
  ListInquiriesResponse,
  DeleteInquiryParams,
  MarkInquiryReadParams,
  MarkInquiryReadBody,
  MarkInquiryReadResponse,
} from "@workspace/api-zod";
import { requireAuth } from "../../middlewares/auth";

const router: IRouter = Router();

function mapInquiry(i: typeof inquiriesTable.$inferSelect) {
  return {
    id: String(i.id),
    propertyId: i.propertyId ?? null,
    propertyTitle: i.propertyTitle ?? null,
    name: i.name,
    phone: i.phone,
    email: i.email,
    message: i.message,
    isRead: i.isRead,
    createdAt: i.createdAt.toISOString(),
  };
}

router.get("/admin/inquiries", requireAuth, async (req, res): Promise<void> => {
  const parsed = ListInquiriesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { page = 1, limit = 20, isRead } = parsed.data;

  const conditions = [];
  if (isRead !== undefined) conditions.push(eq(inquiriesTable.isRead, isRead));
  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const all = await db
    .select()
    .from(inquiriesTable)
    .where(where)
    .orderBy(inquiriesTable.createdAt);

  const total = all.length;
  const totalPages = Math.ceil(total / limit);
  const offset = (page - 1) * limit;
  const inquiries = all.slice(offset, offset + limit).map(mapInquiry);

  const [unreadResult] = await db
    .select({ count: count() })
    .from(inquiriesTable)
    .where(eq(inquiriesTable.isRead, false));

  const unread = Number(unreadResult?.count ?? 0);

  res.json(
    ListInquiriesResponse.parse({ inquiries, total, page, totalPages, unread })
  );
});

router.delete(
  "/admin/inquiries/:id",
  requireAuth,
  async (req, res): Promise<void> => {
    const params = DeleteInquiryParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const id = parseInt(params.data.id, 10);
    if (isNaN(id)) {
      res.status(404).json({ error: "Inquiry not found" });
      return;
    }

    const [deleted] = await db
      .delete(inquiriesTable)
      .where(eq(inquiriesTable.id, id))
      .returning();

    if (!deleted) {
      res.status(404).json({ error: "Inquiry not found" });
      return;
    }

    res.sendStatus(204);
  }
);

router.patch(
  "/admin/inquiries/:id/read",
  requireAuth,
  async (req, res): Promise<void> => {
    const params = MarkInquiryReadParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const body = MarkInquiryReadBody.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: body.error.message });
      return;
    }

    const id = parseInt(params.data.id, 10);
    if (isNaN(id)) {
      res.status(404).json({ error: "Inquiry not found" });
      return;
    }

    const [inquiry] = await db
      .update(inquiriesTable)
      .set({ isRead: body.data.isRead })
      .where(eq(inquiriesTable.id, id))
      .returning();

    if (!inquiry) {
      res.status(404).json({ error: "Inquiry not found" });
      return;
    }

    res.json(MarkInquiryReadResponse.parse(mapInquiry(inquiry)));
  }
);

export default router;
