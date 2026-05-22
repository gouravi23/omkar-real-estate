import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, inquiriesTable, propertiesTable } from "@workspace/db";
import { SubmitInquiryBody } from "@workspace/api-zod";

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

router.post("/inquiries", async (req, res): Promise<void> => {
  const parsed = SubmitInquiryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { propertyId, ...rest } = parsed.data;

  let propertyTitle: string | undefined;
  if (propertyId) {
    const id = parseInt(propertyId, 10);
    if (!isNaN(id)) {
      const [prop] = await db
        .select()
        .from(propertiesTable)
        .where(eq(propertiesTable.id, id));
      propertyTitle = prop?.title;
    }
  }

  const [inquiry] = await db
    .insert(inquiriesTable)
    .values({
      ...rest,
      propertyId: propertyId ?? null,
      propertyTitle: propertyTitle ?? null,
    })
    .returning();

  res.status(201).json(mapInquiry(inquiry!));
});

export { mapInquiry };
export default router;
