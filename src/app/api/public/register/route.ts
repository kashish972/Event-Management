import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Event } from "@/models/Event";
import { RegistrationForm } from "@/models/RegistrationForm";
import { TicketCategory } from "@/models/TicketCategory";
import { Registration } from "@/models/Registration";
import { handleApiError, ok, err } from "@/lib/api";
import { publicRegistrationSchema } from "@/lib/validations/registration";
import { makeRegistrationId } from "@/lib/ids";
import { registrationConfirmationEmail, sendEmail } from "@/lib/email";
import { absoluteUrl } from "@/lib/utils";
import mongoose from "mongoose";

type Field = { id: string; type: string; label: string; required?: boolean; options?: string[] };

function isEmpty(v: unknown) {
  return v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);
}

function validateResponses(fields: Field[], responses: Record<string, unknown>) {
  const cleaned: Record<string, unknown> = {};
  const errors: Record<string, string> = {};
  for (const field of fields) {
    const raw = responses[field.id];
    const val = typeof raw === "string" ? raw.trim() : raw;
    if (field.required && isEmpty(val)) {
      errors[field.id] = `${field.label} is required`;
      continue;
    }
    if (isEmpty(val)) {
      cleaned[field.id] = Array.isArray(val) ? [] : "";
      continue;
    }
    switch (field.type) {
      case "email": {
        const s = String(val).trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) errors[field.id] = `${field.label} must be a valid email`;
        else cleaned[field.id] = s;
        break;
      }
      case "phone": {
        const s = String(val).trim();
        if (!/^[+\d\s().-]{7,20}$/.test(s)) errors[field.id] = `${field.label} must be a valid phone number`;
        else cleaned[field.id] = s;
        break;
      }
      case "number": {
        const n = typeof val === "number" ? val : Number(String(val));
        if (Number.isNaN(n)) errors[field.id] = `${field.label} must be a number`;
        else cleaned[field.id] = n;
        break;
      }
      case "dropdown":
      case "radio": {
        const s = String(val);
        if (field.options?.length && !field.options.includes(s)) errors[field.id] = `${field.label} has an invalid option`;
        else cleaned[field.id] = s;
        break;
      }
      case "checkbox": {
        const arr = Array.isArray(val) ? val.map(String) : [String(val)];
        if (field.options?.length && arr.some((v) => !field.options!.includes(v))) errors[field.id] = `${field.label} has an invalid option`;
        else cleaned[field.id] = arr;
        break;
      }
      case "date": {
        const s = String(val);
        if (Number.isNaN(new Date(s).getTime())) errors[field.id] = `${field.label} must be a valid date`;
        else cleaned[field.id] = s;
        break;
      }
      case "url": {
        const s = String(val).trim();
        try { new URL(s); cleaned[field.id] = s; } catch { errors[field.id] = `${field.label} must be a valid URL`; }
        break;
      }
      case "file": {
        if (val && typeof val === "object" && "url" in (val as Record<string, unknown>)) {
          const u = String((val as Record<string, unknown>).url || "");
          const n = String((val as Record<string, unknown>).name || "file");
          try { new URL(u, "http://localhost"); cleaned[field.id] = { name: n, url: u }; } catch { errors[field.id] = `${field.label} has an invalid file`; }
        } else {
          errors[field.id] = `${field.label} must be an uploaded file`;
        }
        break;
      }
      case "long_text":
      case "short_text":
      default:
        cleaned[field.id] = String(val).trim();
    }
  }
  return { cleaned, errors };
}

function withinWindow(event: { registrationStart?: string; registrationEnd?: string }) {
  const now = Date.now();
  if (event.registrationStart) {
    const start = new Date(event.registrationStart).getTime();
    if (!Number.isNaN(start) && now < start) return "Registration has not started yet";
  }
  if (event.registrationEnd) {
    const end = new Date(event.registrationEnd).getTime();
    if (!Number.isNaN(end) && now > end) return "Registration deadline has passed";
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const input = publicRegistrationSchema.parse(body);
    await connectDB();

    const event = await Event.findOne({ slug: input.slug.toLowerCase() });
    if (!event || event.status !== "published") return err("Event not found", 404);
    if (!event.registrationOpen) return err("Registrations are closed for this event", 400);
    const windowErr = withinWindow(event);
    if (windowErr) return err(windowErr, 400);

    if (!mongoose.isValidObjectId(input.ticketCategoryId)) return err("Invalid ticket category", 400);
    const ticket = await TicketCategory.findOne({ _id: input.ticketCategoryId, eventId: event._id, isActive: true });
    if (!ticket) return err("Selected ticket category is unavailable", 400);

    const form = await RegistrationForm.findOne({ eventId: event._id });
    const fields = ((form?.fields as unknown as Field[]) || []);
    const { cleaned, errors } = validateResponses(fields, input.responses || {});
    if (Object.keys(errors).length > 0) return err("Please fix the highlighted fields", 400, { fieldErrors: errors });

    const emailField = fields.find((f) => f.type === "email");
    const nameField = fields.find((f) => f.id === "full_name") || fields.find((f) => f.label.toLowerCase().includes("name"));
    const phoneField = fields.find((f) => f.type === "phone");
    const participantEmail = emailField ? String(cleaned[emailField.id] || "").toLowerCase() : "";
    const participantName = nameField ? String(cleaned[nameField.id] || "") : "";
    const participantPhone = phoneField ? String(cleaned[phoneField.id] || "") : "";

    // Duplicate protection (best-effort, also enforced by index when present)
    if (participantEmail) {
      const dup = await Registration.findOne({ eventId: event._id, participantEmail, status: "confirmed" }).select("_id").lean();
      if (dup) return err("This email is already registered for this event", 409);
    }

    // Atomic capacity reservation (ticket first)
    const reservedTicket = await TicketCategory.findOneAndUpdate(
      { _id: ticket._id, eventId: event._id, isActive: true, $expr: { $lt: ["$registeredCount", "$quantity"] } },
      { $inc: { registeredCount: 1 } },
      { new: true }
    );
    if (!reservedTicket) return err("This ticket category is sold out", 400);

    // Enforce overall event max registrations atomically
    if ((event.maxRegistrations || 0) > 0) {
      const reservedEvent = await Event.findOneAndUpdate(
        { _id: event._id, registrationCount: { $lt: event.maxRegistrations } },
        { $inc: { registrationCount: 1 } },
        { new: true }
      );
      if (!reservedEvent) {
        // compensate ticket
        await TicketCategory.updateOne({ _id: ticket._id }, { $inc: { registeredCount: -1 } });
        return err("Event registration limit has been reached", 400);
      }
    } else {
      await Event.updateOne({ _id: event._id }, { $inc: { registrationCount: 1 } });
    }

    // Create registration record; retry on rare registrationId collision
    let regDoc = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        regDoc = await Registration.create({
          eventId: event._id,
          organizationId: event.organizationId,
          ticketCategoryId: ticket._id,
          registrationId: makeRegistrationId(),
          participantName,
          participantEmail,
          participantPhone,
          responses: cleaned,
          status: "confirmed",
        });
        break;
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : String(e);
        // duplicate registrationId collision -> retry; duplicate email -> surface nicely
        if (msg.includes("duplicate key") && msg.includes("registrationId") && attempt < 2) continue;
        if (msg.includes("duplicate key") && msg.includes("participantEmail")) {
          // compensate reserved counts
          await TicketCategory.updateOne({ _id: ticket._id }, { $inc: { registeredCount: -1 } });
          await Event.updateOne({ _id: event._id, registrationCount: { $gt: 0 } }, { $inc: { registrationCount: -1 } });
          return err("This email is already registered for this event", 409);
        }
        // compensate on unexpected failure
        await TicketCategory.updateOne({ _id: ticket._id }, { $inc: { registeredCount: -1 } });
        await Event.updateOne({ _id: event._id, registrationCount: { $gt: 0 } }, { $inc: { registrationCount: -1 } });
        throw e;
      }
    }

    if (!regDoc) {
      await TicketCategory.updateOne({ _id: ticket._id }, { $inc: { registeredCount: -1 } });
      await Event.updateOne({ _id: event._id, registrationCount: { $gt: 0 } }, { $inc: { registrationCount: -1 } });
      return err("Could not complete registration. Please try again.", 500);
    }

    // Send confirmation email (best effort; registration already saved)
    if (participantEmail) {
      const eventDate = event.startDate ? `${event.startDate}${event.startTime ? ` ${event.startTime}` : ""}` : undefined;
      const mail = registrationConfirmationEmail({
        eventName: event.name,
        registrationId: regDoc.registrationId,
        participantName: participantName || "there",
        eventDate,
        eventUrl: absoluteUrl(`/event/${event.slug}`),
      });
      try {
        await sendEmail({ to: participantEmail, ...mail });
      } catch (mailErr) {
        console.error("[email] failed", mailErr);
      }
    }

    return ok({
      registration: {
        registrationId: regDoc.registrationId,
        eventName: event.name,
        eventSlug: event.slug,
        participantName,
        participantEmail,
        ticketName: ticket.name,
        createdAt: (regDoc as unknown as { createdAt?: Date }).createdAt?.toISOString?.() || new Date().toISOString(),
      },
    }, 201);
  } catch (e) {
    return handleApiError(e);
  }
}
