import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const TicketCategorySchema = new Schema(
  {
    eventId: { type: Schema.Types.ObjectId, ref: "Event", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, default: "", maxlength: 500 },
    quantity: { type: Number, required: true, min: 0 },
    registeredCount: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

TicketCategorySchema.index({ eventId: 1, name: 1 });

export type TicketCategoryDoc = InferSchemaType<typeof TicketCategorySchema> & { _id: mongoose.Types.ObjectId };

export const TicketCategory: Model<TicketCategoryDoc> =
  (mongoose.models.TicketCategory as Model<TicketCategoryDoc>) ||
  mongoose.model<TicketCategoryDoc>("TicketCategory", TicketCategorySchema);
