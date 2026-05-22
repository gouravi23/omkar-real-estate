import bcrypt from "bcryptjs";
import { Admin } from "../models/Admin";
import { Property } from "../models/Property";
import { logger } from "./logger";

export async function seedDatabase(): Promise<void> {
  const adminCount = await Admin.countDocuments();
  if (adminCount === 0) {
    const passwordHash = await bcrypt.hash("password", 10);
    await Admin.create({
      email: "admin@luxuryrealty.com",
      passwordHash,
      role: "admin",
    });
    logger.info("Seeded admin user");
  }

  const propertyCount = await Property.countDocuments();
  if (propertyCount === 0) {
    await Property.insertMany([
      {
        title: "Luxury Penthouse in Bandra",
        slug: "luxury-penthouse-bandra",
        description: "Stunning 4BHK penthouse with panoramic sea views, private terrace, and world-class amenities in the heart of Bandra West.",
        price: 35000000,
        location: "Bandra West, Mumbai",
        city: "Mumbai",
        propertyType: "apartment",
        listingType: "buy",
        bhk: 4,
        bathrooms: 4,
        area: 3500,
        amenities: ["Sea View", "Private Terrace", "Swimming Pool", "Gym", "Concierge", "Valet Parking"],
        images: ["https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800"],
        featured: true,
        status: "available",
        lat: 19.0596,
        lng: 72.8295,
      },
      {
        title: "Sea-Facing Villa in Juhu",
        slug: "sea-facing-villa-juhu",
        description: "Magnificent 5BHK villa with direct beach access, infinity pool, and lush landscaped gardens in the prestigious Juhu area.",
        price: 75000000,
        location: "Juhu, Mumbai",
        city: "Mumbai",
        propertyType: "villa",
        listingType: "buy",
        bhk: 5,
        bathrooms: 5,
        area: 6000,
        amenities: ["Beach Access", "Infinity Pool", "Home Theater", "Gym", "Staff Quarters", "4-Car Garage"],
        images: ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800"],
        featured: true,
        status: "available",
        lat: 19.1075,
        lng: 72.8263,
      },
      {
        title: "Premium 3BHK in Koregaon Park",
        slug: "premium-3bhk-koregaon-park",
        description: "Elegantly designed 3BHK apartment in Pune's most sought-after neighbourhood, featuring modern interiors and premium finishes.",
        price: 18000000,
        location: "Koregaon Park, Pune",
        city: "Pune",
        propertyType: "apartment",
        listingType: "buy",
        bhk: 3,
        bathrooms: 3,
        area: 2200,
        amenities: ["Club House", "Swimming Pool", "Gym", "24/7 Security", "Power Backup"],
        images: ["https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800"],
        featured: true,
        status: "available",
        lat: 18.5362,
        lng: 73.8914,
      },
      {
        title: "Golf Course Facing Apartment in Bangalore",
        slug: "golf-course-apartment-bangalore",
        description: "Sophisticated 3BHK apartment with stunning views of the KGA Golf Course in the heart of Bangalore's most exclusive locality.",
        price: 22000000,
        location: "Kodihalli, Bangalore",
        city: "Bangalore",
        propertyType: "apartment",
        listingType: "buy",
        bhk: 3,
        bathrooms: 3,
        area: 2400,
        amenities: ["Golf Course View", "Rooftop Pool", "Concierge", "Smart Home", "EV Charging"],
        images: ["https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800"],
        featured: true,
        status: "available",
        lat: 12.9605,
        lng: 77.6488,
      },
      {
        title: "Heritage Haveli in Hyderabad",
        slug: "heritage-haveli-hyderabad",
        description: "Opulent restored haveli featuring traditional Nizami architecture blended with modern luxuries in the heritage district.",
        price: 45000000,
        location: "Banjara Hills, Hyderabad",
        city: "Hyderabad",
        propertyType: "villa",
        listingType: "buy",
        bhk: 6,
        bathrooms: 6,
        area: 8000,
        amenities: ["Heritage Architecture", "Private Pool", "Zenana", "Courtyard Garden", "Staff Quarters"],
        images: ["https://images.unsplash.com/photo-1567767292278-a4f21aa2d36e?w=800"],
        featured: false,
        status: "available",
        lat: 17.4156,
        lng: 78.4347,
      },
      {
        title: "Luxury Studio in Powai",
        slug: "luxury-studio-powai",
        description: "Fully furnished luxury studio apartment with lake views, ideal for executives and professionals.",
        price: 85000,
        location: "Powai, Mumbai",
        city: "Mumbai",
        propertyType: "apartment",
        listingType: "rent",
        bhk: 1,
        bathrooms: 1,
        area: 650,
        amenities: ["Lake View", "Fully Furnished", "Gym", "Concierge", "High-Speed Internet"],
        images: ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800"],
        featured: false,
        status: "available",
        lat: 19.1176,
        lng: 72.9060,
      },
    ]);
    logger.info("Seeded sample properties");
  }
}
