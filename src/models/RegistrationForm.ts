import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const FieldSchema = new Schema(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      required: true,
      enum: ["short_text", "long_text", "email", "phone", "number", "dropdown", "radio", "checkbox", "date", "url", "file"],
    },
    label: { type: String, required: true, trim: true },
    placeholder: { type: String, default: "" },
    required: { type: Boolean, default: false },
    options: { type: [String], default: [] },
    helpText: { type: String, default: "" },
  },
  { _id: false }
);

const RegistrationFormSchema = new Schema(
  {
    eventId: { type: Schema.Types.ObjectId, ref: "Event", required: true, unique: true, index: true },
    fields: { type: [FieldSchema], default: [] },
  },
  { timestamps: true }
);

export type RegistrationFormDoc = InferSchemaType<typeof RegistrationFormSchema> & { _id: mongoose.Types.ObjectId };
export type RegistrationField = InferSchemaType<typeof FieldSchema>;

export const RegistrationForm: Model<RegistrationFormDoc> =
  (mongoose.models.RegistrationForm as Model<RegistrationFormDoc>) ||
  mongoose.model<RegistrationFormDoc>("RegistrationForm", RegistrationFormSchema);
