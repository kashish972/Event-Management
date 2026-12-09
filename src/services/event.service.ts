import { connectDB } from "@/lib/mongodb";
import { Event } from "@/models/Event";
import { LandingPage } from "@/models/LandingPage";
import { RegistrationForm } from "@/models/RegistrationForm";
import { TicketCategory } from "@/models/TicketCategory";
import { Registration } from "@/models/Registration";
import { slugifyText } from "@/lib/utils";
import { defaultFormFields, defaultLandingSections, defaultTheme } from "@/lib/defaults";
import mongoose from "mongoose";

export async function ensureUniqueSlug(base: string, excludeId?: string) {
  await connectDB();
  const root = slugifyText(base) || "event";
  let slug = root;
  let n = 2;
  while (true) {
    const existing = await Event.findOne({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) }).select("_id").lean();
    if (!existing) return slug;
    slug = `${root}-${n++}`;
  }
}

export async function getOwnedEventOrThrow(eventId: string, orgId: string) {
  await connectDB();
  if (!mongoose.isValidObjectId(eventId)) throw new Error("Event not found");
  const event = await Event.findOne({ _id: eventId, organizationId: orgId });
  if (!event) throw new Error("Event not found");
  return event;
}

export async function createDefaultEventArtifacts(eventId: string, eventName: string) {
  await connectDB();
  const eid = new mongoose.Types.ObjectId(eventId);
  await Promise.all([
    LandingPage.updateOne(
      { eventId: eid },
      { $setOnInsert: { eventId: eid, template: "default", sections: defaultLandingSections(eventName), theme: defaultTheme } },
      { upsert: true }
    ),
    RegistrationForm.updateOne(
      { eventId: eid },
      { $setOnInsert: { eventId: eid, fields: defaultFormFields() } },
      { upsert: true }
    ),
    TicketCategory.updateOne(
      { eventId: eid, name: "General Admission" },
      { $setOnInsert: { eventId: eid, name: "General Admission", description: "Free entry", quantity: 100, registeredCount: 0, isActive: true } },
      { upsert: true }
    ),
  ]);
}

export async function deleteEventCascade(eventId: string, orgId: string) {
  const event = await getOwnedEventOrThrow(eventId, orgId);
  await Promise.all([
    LandingPage.deleteOne({ eventId: event._id }),
    RegistrationForm.deleteOne({ eventId: event._id }),
    TicketCategory.deleteMany({ eventId: event._id }),
    Registration.deleteMany({ eventId: event._id, organizationId: orgId }),
    Event.deleteOne({ _id: event._id, organizationId: orgId }),
  ]);
}
