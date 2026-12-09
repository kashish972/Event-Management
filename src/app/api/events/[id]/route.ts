import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getSession } from "@/lib/auth";
import { handleApiError, ok, err } from "@/lib/api";
import { eventUpdateSchema } from "@/lib/validations/event";
import { serializeEvent } from "@/lib/serializers";
import { deleteEventCascade, ensureUniqueSlug, getOwnedEventOrThrow } from "@/services/event.service";

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return err("Unauthorized", 401);
    const { id } = await params;
    const event = await getOwnedEventOrThrow(id, session.orgId);
    return ok({ event: serializeEvent(event) });
  } catch (e) {
    return handleApiError(e);
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return err("Unauthorized", 401);
    const { id } = await params;
    const body = await req.json();
    const input = eventUpdateSchema.parse(body);
    await connectDB();
    const event = await getOwnedEventOrThrow(id, session.orgId);

    if (input.name && input.name !== event.name) {
      event.slug = await ensureUniqueSlug(input.name, String(event._id));
    }

    Object.assign(event, input);
    await event.save();
    return ok({ event: serializeEvent(event) });
  } catch (e) {
    return handleApiError(e);
  }
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return err("Unauthorized", 401);
    const { id } = await params;
    await connectDB();
    await deleteEventCascade(id, session.orgId);
    return ok({ ok: true });
  } catch (e) {
    return handleApiError(e);
  }
}
