import { NextRequest } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { connectDB } from "@/lib/mongodb";
import { Event } from "@/models/Event";
import { handleApiError, ok, err } from "@/lib/api";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await getAdminSession();
    if (!admin) return err("Unauthorized", 401);
    const { id } = await params;
    const body = await req.json();
    const status = body.status;
    if (!["draft", "published", "cancelled"].includes(status)) return err("Invalid status");
    await connectDB();
    const event = await Event.findByIdAndUpdate(id, { status, ...(status === "cancelled" ? { registrationOpen: false } : {}) }, { new: true });
    if (!event) return err("Not found", 404);
    return ok({ event: { id: String(event._id), status: event.status } });
  } catch (e) { return handleApiError(e); }
}
