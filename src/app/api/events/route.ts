import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Event } from "@/models/Event";
import { getSession } from "@/lib/auth";
import { eventBaseSchema } from "@/lib/validations/event";
import { handleApiError, ok, err } from "@/lib/api";
import { serializeEvent } from "@/lib/serializers";
import { createDefaultEventArtifacts, ensureUniqueSlug } from "@/services/event.service";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return err("Unauthorized", 401);
    await connectDB();
    const events = await Event.find({ organizationId: session.orgId }).sort({ createdAt: -1 }).lean();
    return ok({ events: events.map((e) => serializeEvent(e as never)) });
  } catch (e) {
    return handleApiError(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return err("Unauthorized", 401);
    const body = await req.json();
    const input = eventBaseSchema.parse(body);
    await connectDB();

    const slug = await ensureUniqueSlug(input.name);
    const event = await Event.create({
      ...input,
      slug,
      organizationId: session.orgId,
      status: input.status && ["draft", "published"].includes(input.status) ? input.status : "draft",
    });

    await createDefaultEventArtifacts(String(event._id), event.name);
    return ok({ event: serializeEvent(event) }, 201);
  } catch (e) {
    return handleApiError(e);
  }
}
