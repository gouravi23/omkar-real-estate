import { Router, type IRouter } from "express";
import { eq, count } from "drizzle-orm";
import { db, propertiesTable, inquiriesTable } from "@workspace/db";
import { GetDashboardStatsResponse } from "@workspace/api-zod";
import { requireAuth } from "../../middlewares/auth";

const router: IRouter = Router();

router.get("/admin/dashboard", requireAuth, async (_req, res): Promise<void> => {
  const [allProps, allInqs] = await Promise.all([
    db.select().from(propertiesTable),
    db.select().from(inquiriesTable).orderBy(inquiriesTable.createdAt).limit(10),
  ]);

  const [unreadResult] = await db
    .select({ count: count() })
    .from(inquiriesTable)
    .where(eq(inquiriesTable.isRead, false));

  const [totalInqResult] = await db
    .select({ count: count() })
    .from(inquiriesTable);

  const byType: Record<string, number> = {};
  for (const p of allProps) {
    byType[p.propertyType] = (byType[p.propertyType] ?? 0) + 1;
  }

  const stats = {
    totalProperties: allProps.length,
    availableProperties: allProps.filter((p) => p.status === "available").length,
    soldProperties: allProps.filter((p) => p.status === "sold").length,
    rentedProperties: allProps.filter((p) => p.status === "rented").length,
    featuredProperties: allProps.filter((p) => p.featured).length,
    totalInquiries: Number(totalInqResult?.count ?? 0),
    unreadInquiries: Number(unreadResult?.count ?? 0),
    recentInquiries: allInqs.map((i) => ({
      id: String(i.id),
      propertyId: i.propertyId ?? null,
      propertyTitle: i.propertyTitle ?? null,
      name: i.name,
      phone: i.phone,
      email: i.email,
      message: i.message,
      isRead: i.isRead,
      createdAt: i.createdAt.toISOString(),
    })),
    byType,
  };

  res.json(GetDashboardStatsResponse.parse(stats));
});

export default router;
