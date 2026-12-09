import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const OrganizerSchema = new Schema(
  {
    name: { type: String, default: "", trim: true },
    email: { type: String, default: "", trim: true },
    phone: { type: String, default: "", trim: true },
  },
  { _id: false }
);

const EventSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    description: { type: String, default: "", maxlength: 5000 },
    category: { type: String, default: "General", trim: true },
    startDate: { type: String, default: "" }, // YYYY-MM-DD
    endDate: { type: String, default: "" },
    startTime: { type: String, default: "" }, // HH:mm
    endTime: { type: String, default: "" },
    timezone: { type: String, default: "UTC" },
    eventType: { type: String, enum: ["offline", "online"], default: "offline" },
    venue: { type: String, default: "", trim: true },
    onlineUrl: { type: String, default: "", trim: true },
    organizer: { type: OrganizerSchema, default: () => ({}) },
    banner: { type: String, default: "" },
    logo: { type: String, default: "" },
    status: { type: String, enum: ["draft", "published", "cancelled"], default: "draft", index: true },
    registrationOpen: { type: Boolean, default: true },
    maxRegistrations: { type: Number, default: 0, min: 0 }, // 0 = unlimited (subject to ticket caps)
    registrationCount: { type: Number, default: 0, min: 0 },
    registrationStart: { type: String, default: "" }, // ISO/date-time local string
    registrationEnd: { type: String, default: "" },
  },
  { timestamps: true }
);

EventSchema.index({ organizationId: 1, createdAt: -1 });
EventSchema.index({ organizationId: 1, status: 1 });

export type EventDoc = InferSchemaType<typeof EventSchema> & { _id: mongoose.Types.ObjectId };

export const Event: Model<EventDoc> =
  (mongoose.models.Event as Model<EventDoc>) || mongoose.model<EventDoc>("Event", EventSchema);
