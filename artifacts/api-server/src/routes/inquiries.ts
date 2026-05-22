import { Router, type IRouter } from "express";
import { Property } from "../models/Property";
import { Inquiry, mapInquiry } from "../models/Inquiry";
import { SubmitInquiryBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/inquiries", async (req, res): Promise<void> => {
  const parsed = SubmitInquiryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { propertyId, ...rest } = parsed.data;

  let propertyTitle: string | undefined;
  if (propertyId) {
    const prop = await Property.findById(propertyId).catch(() => null);
    propertyTitle = prop?.title;
  }

  const inquiry = await Inquiry.create({
    ...rest,
    propertyId: propertyId ?? null,
    propertyTitle: propertyTitle ?? null,
  });

  res.status(201).json(mapInquiry(inquiry));
});

export { mapInquiry };
export default router;
