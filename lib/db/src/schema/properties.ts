import {
  pgTable,
  text,
  serial,
  boolean,
  real,
  integer,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const propertiesTable = pgTable("properties", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull(),
  price: real("price").notNull(),
  location: text("location").notNull(),
  city: text("city").notNull(),
  propertyType: text("property_type").notNull(),
  listingType: text("listing_type").notNull(),
  bhk: integer("bhk").notNull().default(0),
  bathrooms: integer("bathrooms").notNull().default(0),
  area: real("area").notNull(),
  amenities: text("amenities").array().notNull().default([]),
  images: text("images").array().notNull().default([]),
  featured: boolean("featured").notNull().default(false),
  status: text("status").notNull().default("available"),
  lat: real("lat"),
  lng: real("lng"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertPropertySchema = createInsertSchema(propertiesTable).omit({
  id: true,
  createdAt: true,
});
export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Property = typeof propertiesTable.$inferSelect;
