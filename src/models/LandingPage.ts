import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const SectionSchema = new Schema(
  {
    id: { type: String, required: true },
    type: { type: String, required: true },
    visible: { type: Boolean, default: true },
    data: { type: Schema.Types.Mixed, default: {} },
  },
  { _id: false }
);

const ThemeSchema = new Schema(
  {
    primaryColor: { type: String, default: "#111827" },
    backgroundColor: { type: String, default: "#ffffff" },
    accentColor: { type: String, default: "#f3f4f6" },
    fontFamily: { type: String, default: "Inter" },
  },
  { _id: false }
);

const LandingPageSchema = new Schema(
  {
    eventId: { type: Schema.Types.ObjectId, ref: "Event", required: true, unique: true, index: true },
    template: { type: String, default: "default" },
    sections: { type: [SectionSchema], default: [] },
    theme: { type: ThemeSchema, default: () => ({}) },
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export type LandingPageDoc = InferSchemaType<typeof LandingPageSchema> & { _id: mongoose.Types.ObjectId };

export const LandingPage: Model<LandingPageDoc> =
  (mongoose.models.LandingPage as Model<LandingPageDoc>) ||
  mongoose.model<LandingPageDoc>("LandingPage", LandingPageSchema);
