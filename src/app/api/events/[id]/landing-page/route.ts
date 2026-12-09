import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getSession } from "@/lib/auth";
import { handleApiError, ok, err } from "@/lib/api";
import { getOwnedEventOrThrow } from "@/services/event.service";
import { LandingPage } from "@/models/LandingPage";
import { landingPageSchema } from "@/lib/validations/landing";
import { serializeLandingPage } from "@/lib/serializers";

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return err("Unauthorized", 401);
    const { id } = await params;
    const event = await getOwnedEventOrThrow(id, session.orgId);
    const page = await LandingPage.findOne({ eventId: event._id });
    return ok({ landingPage: serializeLandingPage(page) });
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
    const input = landingPageSchema.parse(body);
    await connectDB();
    const page = await LandingPage.findOneAndUpdate(
      { eventId: event._id },
      { $set: { ...input, eventId: event._id } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    return ok({ landingPage: serializeLandingPage(page) });
  } catch (e) {
    return handleApiError(e);
  }
}
