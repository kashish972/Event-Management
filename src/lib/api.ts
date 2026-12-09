import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function err(message: string, status = 400, details?: unknown) {
  return NextResponse.json({ error: message, details }, { status });
}

export function handleApiError(e: unknown) {
  if (e instanceof ZodError) {
    return err("Validation failed", 400, e.flatten());
  }
  if (e instanceof Error && e.message === "UNAUTHORIZED") {
    return err("Unauthorized", 401);
  }
  if (e instanceof Error && e.message === "FORBIDDEN") {
    return err("Forbidden", 403);
  }
  if (e instanceof Error) {
    const msg = e.message || "Internal server error";
    const status = msg.toLowerCase().includes("not found") ? 404 : 500;
    // Avoid leaking stack traces; log server-side.
    console.error("[api]", e);
    return err(status === 404 ? msg : "Internal server error", status);
  }
  console.error("[api]", e);
  return err("Internal server error", 500);
}
