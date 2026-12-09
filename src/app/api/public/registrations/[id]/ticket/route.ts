import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Registration } from "@/models/Registration";
import { Event } from "@/models/Event";
import { TicketCategory } from "@/models/TicketCategory";
import { err, handleApiError } from "@/lib/api";
import QRCode from "qrcode";

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await connectDB();
    const reg = await Registration.findOne({ registrationId: id }).lean();
    if (!reg) return err("Registration not found", 404);
    const [event, ticket] = await Promise.all([
      Event.findById(reg.eventId).lean(),
      TicketCategory.findById(reg.ticketCategoryId).lean(),
    ]);
    if (!event) return err("Event not found", 404);

    const payload = JSON.stringify({ registrationId: reg.registrationId, event: event.name, slug: event.slug, email: reg.participantEmail, ticket: ticket?.name || "" });
    const qr = await QRCode.toDataURL(payload, { margin: 1, width: 280, color: { dark: "#0f172a", light: "#ffffff" } });

    const html = `<!doctype html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>Ticket ${reg.registrationId}</title>
<style>
body{font-family:ui-sans-serif,system-ui,-apple-system,sans-serif;background:#f8fafc;margin:0;padding:24px;color:#0f172a}
.card{max-width:760px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:20px;overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,.04)}
.top{padding:28px 32px;border-bottom:1px solid #e2e8f0;display:flex;justify-content:space-between;gap:24px;align-items:flex-start}
.brand{font-size:13px;font-weight:600;color:#64748b;letter-spacing:.04em;text-transform:uppercase}
h1{margin:8px 0 6px;font-size:28px;line-height:1.2}.muted{color:#64748b;font-size:14px}
.badge{display:inline-block;background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;padding:6px 10px;border-radius:999px;font-size:12px;font-weight:600}
.body{display:grid;grid-template-columns:1fr 280px;gap:0}
.details{padding:28px 32px}.qr{padding:28px 32px;border-left:1px dashed #e2e8f0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fcfcfd}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:8px}
.label{font-size:12px;color:#64748b;margin-bottom:4px}.value{font-size:14px;font-weight:500;word-break:break-word}
.rid{margin-top:22px;padding:14px 16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px}
.qr img{width:220px;height:220px;border:1px solid #e2e8f0;border-radius:12px;background:#fff}.qr p{margin:12px 0 0;font-size:12px;color:#64748b;text-align:center}
.actions{padding:18px 32px;border-top:1px solid #e2e8f0;display:flex;gap:10px;justify-content:flex-end}
button,a.btn{appearance:none;border:1px solid #e2e8f0;background:#fff;color:#0f172a;padding:10px 14px;border-radius:10px;font-size:14px;font-weight:500;cursor:pointer;text-decoration:none}
.primary{background:#0f172a;color:#fff;border-color:#0f172a}
@media (max-width:760px){.body{grid-template-columns:1fr}.qr{border-left:0;border-top:1px dashed #e2e8f0}.top{flex-direction:column}}
@media print{body{background:#fff;padding:0}.actions{display:none}.card{box-shadow:none}}
</style></head><body>
<div class="card">
  <div class="top"><div><div class="brand">Evently Ticket</div><h1>${escapeHtml(event.name)}</h1><div class="muted">${escapeHtml([event.startDate, event.startTime].filter(Boolean).join(" · ") || "Date TBD")} · ${escapeHtml(event.eventType === "online" ? "Online event" : (event.venue || "In-person"))}</div></div><span class="badge">Confirmed</span></div>
  <div class="body">
    <div class="details">
      <div class="grid">
        <div><div class="label">Attendee</div><div class="value">${escapeHtml(reg.participantName || "—")}</div></div>
        <div><div class="label">Email</div><div class="value">${escapeHtml(reg.participantEmail || "—")}</div></div>
        <div><div class="label">Ticket</div><div class="value">${escapeHtml(ticket?.name || "—")}</div></div>
        <div><div class="label">Registered</div><div class="value">${escapeHtml(new Date((reg as { createdAt?: Date }).createdAt || Date.now()).toLocaleString())}</div></div>
      </div>
      <div class="rid"><div class="label">Registration ID</div><div class="value" style="font-family:ui-monospace,monospace;font-size:16px">${escapeHtml(reg.registrationId)}</div></div>
    </div>
    <div class="qr"><img src="${qr}" alt="Registration QR code"/><p>Present this QR code at check-in.</p></div>
  </div>
  <div class="actions"><a class="btn" href="/event/${encodeURIComponent(event.slug)}">Event page</a><button class="primary" onclick="window.print()">Download / Print ticket</button></div>
</div>
</body></html>`;

    return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
  } catch (e) { return handleApiError(e); }
}

function escapeHtml(v: string) {
  return String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] || c));
}
