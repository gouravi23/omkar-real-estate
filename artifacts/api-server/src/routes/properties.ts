import { Router, type IRouter } from "express";
import { eq, and, gte, lte, ilike, or } from "drizzle-orm";
import { db, propertiesTable } from "@workspace/db";
import {
  ListPropertiesQueryParams,
  ListPropertiesResponse,
  GetFeaturedPropertiesResponse,
  GetPropertyStatsResponse,
  GetPropertyParams,
  GetPropertyResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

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

router.get("/properties", async (req, res): Promise<void> => {
  const parsed = ListPropertiesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const {
    listingType,
    propertyType,
    city,
    bhk,
    priceMin,
    priceMax,
    search,
    page = 1,
    limit = 12,
  } = parsed.data;

  const conditions = [];
  if (listingType) conditions.push(eq(propertiesTable.listingType, listingType));
  if (propertyType) conditions.push(eq(propertiesTable.propertyType, propertyType));
  if (city) conditions.push(ilike(propertiesTable.city, `%${city}%`));
  if (bhk) conditions.push(eq(propertiesTable.bhk, bhk));
  if (priceMin != null) conditions.push(gte(propertiesTable.price, priceMin));
  if (priceMax != null) conditions.push(lte(propertiesTable.price, priceMax));
  if (search) {
    conditions.push(
      or(
        ilike(propertiesTable.title, `%${search}%`),
        ilike(propertiesTable.location, `%${search}%`),
        ilike(propertiesTable.city, `%${search}%`)
      )!
    );
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const allProperties = await db
    .select()
    .from(propertiesTable)
    .where(where)
    .orderBy(propertiesTable.createdAt);

  const total = allProperties.length;
  const totalPages = Math.ceil(total / limit);
  const offset = (page - 1) * limit;
  const properties = allProperties.slice(offset, offset + limit).map(mapProperty);

  res.json(
    ListPropertiesResponse.parse({ properties, total, page, totalPages })
  );
});

router.get("/properties/featured", async (_req, res): Promise<void> => {
  const properties = await db
    .select()
    .from(propertiesTable)
    .where(eq(propertiesTable.featured, true))
    .limit(8);

  res.json(GetFeaturedPropertiesResponse.parse(properties.map(mapProperty)));
});

router.get("/properties/stats", async (_req, res): Promise<void> => {
  const all = await db.select().from(propertiesTable);

  const byType: Record<string, number> = {};
  const byCities: Record<string, number> = {};

  for (const p of all) {
    byType[p.propertyType] = (byType[p.propertyType] ?? 0) + 1;
    byCities[p.city] = (byCities[p.city] ?? 0) + 1;
  }

  const stats = {
    total: all.length,
    available: all.filter((p) => p.status === "available").length,
    sold: all.filter((p) => p.status === "sold").length,
    rented: all.filter((p) => p.status === "rented").length,
    byType,
    byCities,
  };

  res.json(GetPropertyStatsResponse.parse(stats));
});

router.get("/properties/:id", async (req, res): Promise<void> => {
  const params = GetPropertyParams.safeParse(req.params);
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

  res.json(GetPropertyResponse.parse(mapProperty(property)));
});

export default router;
