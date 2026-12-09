import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const OrganizationSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true, index: true },
    phone: { type: String, trim: true, default: "" },
    passwordHash: { type: String, required: true },
    logo: { type: String, default: "" },
    description: { type: String, default: "", maxlength: 2000 },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
  },
  { timestamps: true }
);

export type OrganizationDoc = InferSchemaType<typeof OrganizationSchema> & { _id: mongoose.Types.ObjectId };

export const Organization: Model<OrganizationDoc> =
  (mongoose.models.Organization as Model<OrganizationDoc>) ||
  mongoose.model<OrganizationDoc>("Organization", OrganizationSchema);
