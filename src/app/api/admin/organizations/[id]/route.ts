import { NextRequest } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { connectDB } from "@/lib/mongodb";
import { Organization } from "@/models/Organization";
import { handleApiError, ok, err } from "@/lib/api";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await getAdminSession();
    if (!admin) return err("Unauthorized", 401);
    const { id } = await params;
    const body = await req.json();
    const status = body.status;
    if (!["active", "inactive"].includes(status)) return err("Invalid status");
    await connectDB();
    const org = await Organization.findByIdAndUpdate(id, { status }, { new: true });
    if (!org) return err("Not found", 404);
    return ok({ organization: { id: String(org._id), status: org.status } });
  } catch (e) { return handleApiError(e); }
}
