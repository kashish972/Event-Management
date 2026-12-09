import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getSession } from "@/lib/auth";
import { handleApiError, ok, err } from "@/lib/api";
import { getOwnedEventOrThrow } from "@/services/event.service";
import { RegistrationForm } from "@/models/RegistrationForm";
import { registrationFormSchema } from "@/lib/validations/form";
import { serializeForm } from "@/lib/serializers";

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return err("Unauthorized", 401);
    const { id } = await params;
    const event = await getOwnedEventOrThrow(id, session.orgId);
    const form = await RegistrationForm.findOne({ eventId: event._id });
    return ok({ form: serializeForm(form) });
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
    const input = registrationFormSchema.parse(body);
    await connectDB();

    // Ensure unique field IDs
    const ids = new Set<string>();
    for (const f of input.fields) {
      if (ids.has(f.id)) return err(`Duplicate field id: ${f.id}`);
      ids.add(f.id);
    }

    const form = await RegistrationForm.findOneAndUpdate(
      { eventId: event._id },
      { $set: { eventId: event._id, fields: input.fields } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    return ok({ form: serializeForm(form) });
  } catch (e) {
    return handleApiError(e);
  }
}
