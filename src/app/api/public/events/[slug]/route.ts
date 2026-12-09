import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Event } from "@/models/Event";
import { LandingPage } from "@/models/LandingPage";
import { RegistrationForm } from "@/models/RegistrationForm";
import { TicketCategory } from "@/models/TicketCategory";
import { handleApiError, ok, err } from "@/lib/api";
import { serializeEvent, serializeForm, serializeLandingPage, serializeTicket } from "@/lib/serializers";

export async function GET(_: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    await connectDB();
    const event = await Event.findOne({ slug: slug.toLowerCase() });
    if (!event) return err("Event not found", 404);
    if (event.status !== "published") return err("Event not found", 404);

    const [landing, form, tickets] = await Promise.all([
      LandingPage.findOne({ eventId: event._id }),
      RegistrationForm.findOne({ eventId: event._id }),
      TicketCategory.find({ eventId: event._id, isActive: true }).sort({ createdAt: 1 }),
    ]);

    return ok({
      event: serializeEvent(event),
      landingPage: serializeLandingPage(landing),
      form: serializeForm(form),
      tickets: tickets.map(serializeTicket),
    });
  } catch (e) {
    return handleApiError(e);
  }
}
