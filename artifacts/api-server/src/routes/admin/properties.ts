import { Router, type IRouter } from "express";
import { eq, ilike, and } from "drizzle-orm";
import { db, propertiesTable } from "@workspace/db";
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

function mapProperty(p: typeof propertiesTable.$inferSelect) {
  return {
    id: String(p.id),
    title: p.title,
    slug: p.slug,
    description: p.description,
    price: p.price,
    location: p.location,
    city: p.city,
    propertyType: p.propertyType,
    listingType: p.listingType as "buy" | "rent" | "lease",
    bhk: p.bhk,
    bathrooms: p.bathrooms,
    area: p.area,
    amenities: p.amenities,
    images: p.images,
    featured: p.featured,
    status: p.status as "available" | "sold" | "rented",
    lat: p.lat ?? null,
    lng: p.lng ?? null,
    createdAt: p.createdAt.toISOString(),
  };
}

router.get("/admin/properties", requireAuth, async (req, res): Promise<void> => {
  const parsed = AdminListPropertiesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { page = 1, limit = 20, search, status } = parsed.data;

  const conditions = [];
  if (search) conditions.push(ilike(propertiesTable.title, `%${search}%`));
  if (status) conditions.push(eq(propertiesTable.status, status));
  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const all = await db.select().from(propertiesTable).where(where);
  const total = all.length;
  const totalPages = Math.ceil(total / limit);
  const offset = (page - 1) * limit;
  const properties = all.slice(offset, offset + limit).map(mapProperty);

  res.json(
    AdminListPropertiesResponse.parse({ properties, total, page, totalPages })
  );
});

router.post("/admin/properties", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreatePropertyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;
  const slug = slugify(data.title);

  const [property] = await db
    .insert(propertiesTable)
    .values({
      ...data,
      slug,
      amenities: data.amenities ?? [],
      images: data.images ?? [],
      featured: data.featured ?? false,
      lat: data.lat ?? null,
      lng: data.lng ?? null,
    })
    .returning();

  res.status(201).json(mapProperty(property!));
});

router.get(
  "/admin/properties/:id",
  requireAuth,
  async (req, res): Promise<void> => {
    const params = AdminGetPropertyParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const id = parseInt(params.data.id, 10);
    if (isNaN(id)) {
      res.status(404).json({ error: "Property not found" });
      return;
    }

    const [property] = await db
      .select()
      .from(propertiesTable)
      .where(eq(propertiesTable.id, id));

    if (!property) {
      res.status(404).json({ error: "Property not found" });
      return;
    }

    res.json(AdminGetPropertyResponse.parse(mapProperty(property)));
  }
);

router.put(
  "/admin/properties/:id",
  requireAuth,
  async (req, res): Promise<void> => {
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

    const id = parseInt(params.data.id, 10);
    if (isNaN(id)) {
      res.status(404).json({ error: "Property not found" });
      return;
    }

    const updateData: Record<string, unknown> = { ...body.data };
    if (body.data.title) updateData.slug = slugify(body.data.title);

    const [property] = await db
      .update(propertiesTable)
      .set(updateData)
      .where(eq(propertiesTable.id, id))
      .returning();

    if (!property) {
      res.status(404).json({ error: "Property not found" });
      return;
    }

    res.json(UpdatePropertyResponse.parse(mapProperty(property)));
  }
);

router.delete(
  "/admin/properties/:id",
  requireAuth,
  async (req, res): Promise<void> => {
    const params = DeletePropertyParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const id = parseInt(params.data.id, 10);
    if (isNaN(id)) {
      res.status(404).json({ error: "Property not found" });
      return;
    }

    const [deleted] = await db
      .delete(propertiesTable)
      .where(eq(propertiesTable.id, id))
      .returning();

    if (!deleted) {
      res.status(404).json({ error: "Property not found" });
      return;
    }

    res.sendStatus(204);
  }
);

router.patch(
  "/admin/properties/:id/featured",
  requireAuth,
  async (req, res): Promise<void> => {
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

    const id = parseInt(params.data.id, 10);
    const [property] = await db
      .update(propertiesTable)
      .set({ featured: body.data.featured })
      .where(eq(propertiesTable.id, id))
      .returning();

    if (!property) {
      res.status(404).json({ error: "Property not found" });
      return;
    }

    res.json(ToggleFeaturedResponse.parse(mapProperty(property)));
  }
);

router.patch(
  "/admin/properties/:id/status",
  requireAuth,
  async (req, res): Promise<void> => {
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

    const id = parseInt(params.data.id, 10);
    const [property] = await db
      .update(propertiesTable)
      .set({ status: body.data.status })
      .where(eq(propertiesTable.id, id))
      .returning();

    if (!property) {
      res.status(404).json({ error: "Property not found" });
      return;
    }

    res.json(UpdatePropertyStatusResponse.parse(mapProperty(property)));
  }
);

export default router;
