import { Router, type IRouter } from "express";
import { Property, mapProperty } from "../../models/Property";
import {
  AdminListPropertiesQueryParams,
  AdminListPropertiesResponse,
  CreatePropertyBody,
  AdminGetPropertyParams,
  AdminGetPropertyResponse,
  UpdatePropertyParams,
  UpdatePropertyBody,
  UpdatePropertyResponse,
  DeletePropertyParams,
  ToggleFeaturedParams,
  ToggleFeaturedBody,
  ToggleFeaturedResponse,
  UpdatePropertyStatusParams,
  UpdatePropertyStatusBody,
  UpdatePropertyStatusResponse,
} from "@workspace/api-zod";
import { requireAuth } from "../../middlewares/auth";

const router: IRouter = Router();

function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 80) +
    "-" +
    Date.now()
  );
}

router.get("/admin/properties", requireAuth, async (req, res): Promise<void> => {
  const parsed = AdminListPropertiesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { page = 1, limit = 20, search, status } = parsed.data;

  const filter: Record<string, unknown> = {};
  if (search) filter.title = { $regex: search, $options: "i" };
  if (status) filter.status = status;

  const total = await Property.countDocuments(filter);
  const totalPages = Math.ceil(total / limit);
  const offset = (page - 1) * limit;

  const docs = await Property.find(filter).skip(offset).limit(limit);
  const properties = docs.map(mapProperty);

  res.json(AdminListPropertiesResponse.parse({ properties, total, page, totalPages }));
});

router.post("/admin/properties", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreatePropertyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;
  const slug = slugify(data.title);

  const property = await Property.create({
    ...data,
    slug,
    amenities: data.amenities ?? [],
    images: data.images ?? [],
    featured: data.featured ?? false,
    lat: data.lat ?? null,
    lng: data.lng ?? null,
  });

  res.status(201).json(mapProperty(property));
});

router.get("/admin/properties/:id", requireAuth, async (req, res): Promise<void> => {
  const params = AdminGetPropertyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const property = await Property.findById(params.data.id).catch(() => null);
  if (!property) {
    res.status(404).json({ error: "Property not found" });
    return;
  }

  res.json(AdminGetPropertyResponse.parse(mapProperty(property)));
});

router.put("/admin/properties/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdatePropertyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = UpdatePropertyBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const updateData: Record<string, unknown> = { ...body.data };
  if (body.data.title) updateData.slug = slugify(body.data.title);

  const property = await Property.findByIdAndUpdate(
    params.data.id,
    { $set: updateData },
    { new: true }
  ).catch(() => null);

  if (!property) {
    res.status(404).json({ error: "Property not found" });
    return;
  }

  res.json(UpdatePropertyResponse.parse(mapProperty(property)));
});

router.delete("/admin/properties/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeletePropertyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const deleted = await Property.findByIdAndDelete(params.data.id).catch(() => null);
  if (!deleted) {
    res.status(404).json({ error: "Property not found" });
    return;
  }

  res.sendStatus(204);
});

router.patch("/admin/properties/:id/featured", requireAuth, async (req, res): Promise<void> => {
  const params = ToggleFeaturedParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = ToggleFeaturedBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const property = await Property.findByIdAndUpdate(
    params.data.id,
    { $set: { featured: body.data.featured } },
    { new: true }
  ).catch(() => null);

  if (!property) {
    res.status(404).json({ error: "Property not found" });
    return;
  }

  res.json(ToggleFeaturedResponse.parse(mapProperty(property)));
});

router.patch("/admin/properties/:id/status", requireAuth, async (req, res): Promise<void> => {
  const params = UpdatePropertyStatusParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = UpdatePropertyStatusBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const property = await Property.findByIdAndUpdate(
    params.data.id,
    { $set: { status: body.data.status } },
    { new: true }
  ).catch(() => null);

  if (!property) {
    res.status(404).json({ error: "Property not found" });
    return;
  }

  res.json(UpdatePropertyStatusResponse.parse(mapProperty(property)));
});

export default router;
