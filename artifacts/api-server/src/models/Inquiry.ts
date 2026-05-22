import mongoose, { Schema, Document } from "mongoose";

export interface IInquiry extends Document {
  propertyId: string | null;
  propertyTitle: string | null;
  name: string;
  phone: string;
  email: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
}

const InquirySchema = new Schema<IInquiry>(
  {
    propertyId: { type: String, default: null },
    propertyTitle: { type: String, default: null },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" } }
);

export function mapInquiry(i: IInquiry) {
  return {
    id: String(i._id),
    propertyId: i.propertyId ?? null,
    propertyTitle: i.propertyTitle ?? null,
    name: i.name,
    phone: i.phone,
    email: i.email,
    message: i.message,
    isRead: i.isRead,
    createdAt: i.createdAt.toISOString(),
  };
}

export const Inquiry = mongoose.model<IInquiry>("Inquiry", InquirySchema);
