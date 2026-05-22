import { Router, type IRouter } from "express";
import { Inquiry, mapInquiry } from "../../models/Inquiry";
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

router.get("/admin/inquiries", requireAuth, async (req, res): Promise<void> => {
  const parsed = ListInquiriesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { page = 1, limit = 20, isRead } = parsed.data;

  const filter: Record<string, unknown> = {};
  if (isRead !== undefined) filter.isRead = isRead;

  const total = await Inquiry.countDocuments(filter);
  const totalPages = Math.ceil(total / limit);
  const offset = (page - 1) * limit;

  const all = await Inquiry.find(filter).sort({ createdAt: 1 }).skip(offset).limit(limit);
  const inquiries = all.map(mapInquiry);

  const unread = await Inquiry.countDocuments({ isRead: false });

  res.json(ListInquiriesResponse.parse({ inquiries, total, page, totalPages, unread }));
});

router.delete("/admin/inquiries/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteInquiryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const deleted = await Inquiry.findByIdAndDelete(params.data.id).catch(() => null);
  if (!deleted) {
    res.status(404).json({ error: "Inquiry not found" });
    return;
  }

  res.sendStatus(204);
});

router.patch("/admin/inquiries/:id/read", requireAuth, async (req, res): Promise<void> => {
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

  const inquiry = await Inquiry.findByIdAndUpdate(
    params.data.id,
    { $set: { isRead: body.data.isRead } },
    { new: true }
  ).catch(() => null);

  if (!inquiry) {
    res.status(404).json({ error: "Inquiry not found" });
    return;
  }

  res.json(MarkInquiryReadResponse.parse(mapInquiry(inquiry)));
});

export default router;
