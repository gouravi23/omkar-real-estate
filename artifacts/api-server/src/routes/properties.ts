import { Router, type IRouter } from "express";
import { Property, mapProperty } from "../models/Property";
import {
  ListPropertiesQueryParams,
  ListPropertiesResponse,
  GetFeaturedPropertiesResponse,
  GetPropertyStatsResponse,
  GetPropertyParams,
  GetPropertyResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/properties", async (req, res): Promise<void> => {
  const parsed = ListPropertiesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { listingType, propertyType, city, bhk, priceMin, priceMax, search, page = 1, limit = 12 } = parsed.data;

  const filter: Record<string, unknown> = {};
  if (listingType) filter.listingType = listingType;
  if (propertyType) filter.propertyType = propertyType;
  if (city) filter.city = { $regex: city, $options: "i" };
  if (bhk) filter.bhk = bhk;
  if (priceMin != null || priceMax != null) {
    filter.price = {};
    if (priceMin != null) (filter.price as Record<string, number>).$gte = priceMin;
    if (priceMax != null) (filter.price as Record<string, number>).$lte = priceMax;
  }
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { location: { $regex: search, $options: "i" } },
      { city: { $regex: search, $options: "i" } },
    ];
  }

  const total = await Property.countDocuments(filter);
  const totalPages = Math.ceil(total / limit);
  const offset = (page - 1) * limit;

  const docs = await Property.find(filter).sort({ createdAt: 1 }).skip(offset).limit(limit);
  const properties = docs.map(mapProperty);

  res.json(ListPropertiesResponse.parse({ properties, total, page, totalPages }));
});

router.get("/properties/featured", async (_req, res): Promise<void> => {
  const docs = await Property.find({ featured: true }).limit(8);
  res.json(GetFeaturedPropertiesResponse.parse(docs.map(mapProperty)));
});

router.get("/properties/stats", async (_req, res): Promise<void> => {
  const all = await Property.find();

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

  const property = await Property.findById(params.data.id).catch(() => null);
  if (!property) {
    res.status(404).json({ error: "Property not found" });
    return;
  }

  res.json(GetPropertyResponse.parse(mapProperty(property)));
});

export default router;
