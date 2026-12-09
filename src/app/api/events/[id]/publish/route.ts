import { NextRequest } from "next/server";
import { getSession } from "@/lib/auth";
import { handleApiError, ok, err } from "@/lib/api";
import { getOwnedEventOrThrow } from "@/services/event.service";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return err("Unauthorized", 401);
    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const event = await getOwnedEventOrThrow(id, session.orgId);

    if (typeof body.status === "string" && ["draft", "published", "cancelled"].includes(body.status)) {
      event.status = body.status;
    }
    if (typeof body.registrationOpen === "boolean") {
      event.registrationOpen = body.registrationOpen;
    }
    await event.save();
    return ok({ event: { id: String(event._id), status: event.status, registrationOpen: event.registrationOpen, slug: event.slug } });
  } catch (e) {
    return handleApiError(e);
  }
}
