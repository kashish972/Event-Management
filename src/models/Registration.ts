import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const RegistrationSchema = new Schema(
  {
    eventId: { type: Schema.Types.ObjectId, ref: "Event", required: true, index: true },
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    ticketCategoryId: { type: Schema.Types.ObjectId, ref: "TicketCategory", required: true, index: true },
    registrationId: { type: String, required: true, unique: true, index: true },
    participantName: { type: String, default: "", trim: true },
    participantEmail: { type: String, default: "", trim: true, lowercase: true },
    participantPhone: { type: String, default: "", trim: true },
    responses: { type: Schema.Types.Mixed, default: {} },
    status: { type: String, enum: ["confirmed", "cancelled"], default: "confirmed" },
  },
  { timestamps: true }
);

RegistrationSchema.index({ eventId: 1, createdAt: -1 });
RegistrationSchema.index({ eventId: 1, participantEmail: 1 });
RegistrationSchema.index({ eventId: 1, participantEmail: 1, status: 1 }, { unique: true, partialFilterExpression: { participantEmail: { $type: "string", $gt: "" }, status: "confirmed" } });
RegistrationSchema.index({ eventId: 1, ticketCategoryId: 1 });

export type RegistrationDoc = InferSchemaType<typeof RegistrationSchema> & { _id: mongoose.Types.ObjectId };

export const Registration: Model<RegistrationDoc> =
  (mongoose.models.Registration as Model<RegistrationDoc>) ||
  mongoose.model<RegistrationDoc>("Registration", RegistrationSchema);
