import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getSession } from "@/lib/auth";
import { handleApiError, err } from "@/lib/api";
import { getOwnedEventOrThrow } from "@/services/event.service";
import { Registration } from "@/models/Registration";
import { TicketCategory } from "@/models/TicketCategory";
import { RegistrationForm } from "@/models/RegistrationForm";

function csvEscape(v: unknown) {
  const s = v == null ? "" : String(v);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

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

    const [registrations, tickets, form] = await Promise.all([
      Registration.find(filter).sort({ createdAt: -1 }).lean(),
      TicketCategory.find({ eventId: event._id }).lean(),
      RegistrationForm.findOne({ eventId: event._id }).lean(),
    ]);

    const ticketMap = new Map(tickets.map((t) => [String(t._id), t.name]));
    const fields = (form?.fields || []) as Array<{ id: string; label: string }>;
    const baseHeaders = ["Registration ID", "Name", "Email", "Phone", "Ticket Category", "Status", "Registered At"];
    const responseHeaders = fields.map((f) => f.label || f.id);
    const headers = [...baseHeaders, ...responseHeaders];

    const rows = registrations.map((r) => {
      const rec = r as Record<string, unknown>;
      const responses = (rec.responses || {}) as Record<string, unknown>;
      const base = [
        rec.registrationId,
        rec.participantName,
        rec.participantEmail,
        rec.participantPhone,
        ticketMap.get(String(rec.ticketCategoryId)) || "",
        rec.status,
        (rec.createdAt as Date | undefined)?.toISOString?.() || "",
      ];
      const extra = fields.map((f) => {
        const v = responses[f.id];
        return Array.isArray(v) ? v.join("; ") : v;
      });
      return [...base, ...extra];
    });

    const csv = [headers, ...rows].map((row) => row.map(csvEscape).join(",")).join("\n");
    return new Response(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${event.slug || "event"}-registrations.csv"`,
      },
    });
  } catch (e) {
    return handleApiError(e);
  }
}
