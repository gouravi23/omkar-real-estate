import mongoose, { Schema, Document } from "mongoose";

export interface IProperty extends Document {
  title: string;
  slug: string;
  description: string;
  price: number;
  location: string;
  city: string;
  propertyType: string;
  listingType: "buy" | "rent" | "lease";
  bhk: number;
  bathrooms: number;
  area: number;
  amenities: string[];
  images: string[];
  videoUrl: string | null;
  featured: boolean;
  status: "available" | "sold" | "rented";
  lat: number | null;
  lng: number | null;
  createdAt: Date;
}

const PropertySchema = new Schema<IProperty>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    location: { type: String, required: true },
    city: { type: String, required: true },
    propertyType: { type: String, required: true },
    listingType: { type: String, enum: ["buy", "rent", "lease"], required: true },
    bhk: { type: Number, required: true },
    bathrooms: { type: Number, required: true },
    area: { type: Number, required: true },
    amenities: { type: [String], default: [] },
    images: { type: [String], default: [] },
    videoUrl: { type: String, default: null },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ["available", "sold", "rented"], default: "available" },
    lat: { type: Number, default: null },
    lng: { type: Number, default: null },
  },
  { timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" } }
);

export function mapProperty(p: IProperty) {
  return {
    id: String(p._id),
    title: p.title,
    slug: p.slug,
    description: p.description,
    price: p.price,
    location: p.location,
    city: p.city,
    propertyType: p.propertyType,
    listingType: p.listingType,
    bhk: p.bhk,
    bathrooms: p.bathrooms,
    area: p.area,
    amenities: p.amenities,
    images: p.images,
    videoUrl: p.videoUrl ?? null,
    featured: p.featured,
    status: p.status,
    lat: p.lat ?? null,
    lng: p.lng ?? null,
    createdAt: p.createdAt.toISOString(),
  };
}

export const Property = mongoose.model<IProperty>("Property", PropertySchema);
