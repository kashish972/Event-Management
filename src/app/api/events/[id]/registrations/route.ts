import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getSession } from "@/lib/auth";
import { handleApiError, ok, err } from "@/lib/api";
import { getOwnedEventOrThrow } from "@/services/event.service";
import { Registration } from "@/models/Registration";
import { TicketCategory } from "@/models/TicketCategory";
import { serializeRegistration, serializeTicket } from "@/lib/serializers";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return err("Unauthorized", 401);
    const { id } = await params;
    const event = await getOwnedEventOrThrow(id, session.orgId);
    await connectDB();

    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") || "").trim();
    const ticketCategoryId = searchParams.get("ticketCategoryId") || "";
    const from = searchParams.get("from") || "";
    const to = searchParams.get("to") || "";

    const filter: Record<string, unknown> = { eventId: event._id, organizationId: session.orgId };
    if (ticketCategoryId) filter.ticketCategoryId = ticketCategoryId;
    if (q) {
      filter.$or = [
        { participantName: { $regex: q, $options: "i" } },
        { participantEmail: { $regex: q, $options: "i" } },
        { participantPhone: { $regex: q, $options: "i" } },
        { registrationId: { $regex: q, $options: "i" } },
      ];
    }
    if (from || to) {
      const range: Record<string, Date> = {};
      if (from) range.$gte = new Date(from);
      if (to) { const d = new Date(to); d.setHours(23,59,59,999); range.$lte = d; }
      filter.createdAt = range;
    }

    const [registrations, tickets] = await Promise.all([
      Registration.find(filter).sort({ createdAt: -1 }).lean(),
      TicketCategory.find({ eventId: event._id }).lean(),
    ]);

    const ticketMap = new Map(tickets.map((t) => [String(t._id), t.name]));
    const items = registrations.map((r) => ({
      ...serializeRegistration(r as never),
      ticketCategoryName: ticketMap.get(String((r as { ticketCategoryId: unknown }).ticketCategoryId)) || "Unknown",
    }));

    return ok({ registrations: items, tickets: tickets.map((t) => serializeTicket(t as never)) });
  } catch (e) {
    return handleApiError(e);
  }
}
