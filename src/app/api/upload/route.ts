import { NextRequest } from "next/server";
import { getSession } from "@/lib/auth";
import { handleApiError, ok, err } from "@/lib/api";
import { v2 as cloudinary } from "cloudinary";
import { randomUUID } from "crypto";
import path from "path";
import { mkdir, writeFile } from "fs/promises";

export const runtime = "nodejs";

function cloudinaryConfigured() {
  return !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return err("Unauthorized", 401);

    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return err("File is required");

    if (!file.type.startsWith("image/")) return err("Only image uploads are allowed");
    if (file.size > 4 * 1024 * 1024) return err("Image must be 4MB or smaller");

    const bytes = Buffer.from(await file.arrayBuffer());

    if (cloudinaryConfigured()) {
      cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
      });
      const dataUri = `data:${file.type};base64,${bytes.toString("base64")}`;
      const upload = await cloudinary.uploader.upload(dataUri, {
        folder: "evently",
        resource_type: "image",
      });
      return ok({ url: upload.secure_url });
    }

    // Local dev fallback when Cloudinary is not configured.
    const ext = path.extname(file.name) || (file.type === "image/png" ? ".png" : file.type === "application/pdf" ? ".pdf" : ".jpg");
    const name = `${Date.now()}-${randomUUID().slice(0, 8)}${ext}`;
    const dir = path.join(process.cwd(), "public", "uploads");
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, name), bytes);
    return ok({ url: `/uploads/${name}`, local: true });
  } catch (e) {
    return handleApiError(e);
  }
}
