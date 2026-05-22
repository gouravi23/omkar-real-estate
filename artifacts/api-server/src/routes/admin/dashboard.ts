import { Router, type IRouter } from "express";
import { Property } from "../../models/Property";
import { Inquiry } from "../../models/Inquiry";
import { GetDashboardStatsResponse } from "@workspace/api-zod";
import { requireAuth } from "../../middlewares/auth";

const router: IRouter = Router();

router.get("/admin/dashboard", requireAuth, async (_req, res): Promise<void> => {
  const [allProps, recentInqs, unread, totalInquiries] = await Promise.all([
    Property.find(),
    Inquiry.find().sort({ createdAt: -1 }).limit(10),
    Inquiry.countDocuments({ isRead: false }),
    Inquiry.countDocuments(),
  ]);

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
    totalInquiries,
    unreadInquiries: unread,
    recentInquiries: recentInqs.map((i) => ({
      id: String(i._id),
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
