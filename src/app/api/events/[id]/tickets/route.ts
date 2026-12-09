import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getSession } from "@/lib/auth";
import { handleApiError, ok, err } from "@/lib/api";
import { getOwnedEventOrThrow } from "@/services/event.service";
import { TicketCategory } from "@/models/TicketCategory";
import { ticketCategoriesSchema, ticketCategorySchema } from "@/lib/validations/ticket";
import { serializeTicket } from "@/lib/serializers";

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return err("Unauthorized", 401);
    const { id } = await params;
    const event = await getOwnedEventOrThrow(id, session.orgId);
    const tickets = await TicketCategory.find({ eventId: event._id }).sort({ createdAt: 1 });
    return ok({ tickets: tickets.map(serializeTicket) });
  } catch (e) {
    return handleApiError(e);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return err("Unauthorized", 401);
    const { id } = await params;
    const event = await getOwnedEventOrThrow(id, session.orgId);
    const body = await req.json();
    const input = ticketCategoriesSchema.parse(body);
    await connectDB();

    // Replace strategy while preserving registeredCount when matching by _id.
    const existing = await TicketCategory.find({ eventId: event._id });
    const existingById = new Map(existing.map((t) => [String(t._id), t]));
    const keepIds = new Set<string>();

    const ops = input.categories.map(async (c) => {
      const raw = c as { _id?: string; id?: string; name: string; description?: string; quantity: number; isActive?: boolean };
      const idCandidate = raw._id || raw.id;
      if (idCandidate && existingById.has(String(idCandidate))) {
        const doc = existingById.get(String(idCandidate))!;
        if (raw.quantity < (doc.registeredCount || 0)) {
          throw new Error(`Quantity for "${doc.name}" cannot be less than registered count (${doc.registeredCount})`);
        }
        doc.name = raw.name;
        doc.description = raw.description || "";
        doc.quantity = raw.quantity;
        doc.isActive = raw.isActive !== false;
        await doc.save();
        keepIds.add(String(doc._id));
        return doc;
      }
      const created = await TicketCategory.create({
        eventId: event._id,
        name: raw.name,
        description: raw.description || "",
        quantity: raw.quantity,
        isActive: raw.isActive !== false,
        registeredCount: 0,
      });
      keepIds.add(String(created._id));
      return created;
    });

    await Promise.all(ops);

    // delete removed categories only if they have no registrations
    for (const doc of existing) {
      if (!keepIds.has(String(doc._id))) {
        if ((doc.registeredCount || 0) > 0) throw new Error(`Cannot remove "${doc.name}" because it already has registrations`);
        await TicketCategory.deleteOne({ _id: doc._id, eventId: event._id });
      }
    }

    const tickets = await TicketCategory.find({ eventId: event._id }).sort({ createdAt: 1 });
    return ok({ tickets: tickets.map(serializeTicket) });
  } catch (e) {
    return handleApiError(e);
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return err("Unauthorized", 401);
    const { id } = await params;
    const event = await getOwnedEventOrThrow(id, session.orgId);
    const body = await req.json();
    const input = ticketCategorySchema.parse(body);
    await connectDB();
    const created = await TicketCategory.create({ ...input, eventId: event._id, registeredCount: 0 });
    return ok({ ticket: serializeTicket(created) }, 201);
  } catch (e) {
    return handleApiError(e);
  }
}
