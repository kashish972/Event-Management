import nodemailer from "nodemailer";
import { Resend } from "resend";

type SendEmailInput = { to: string; subject: string; html: string; text?: string };

export async function sendEmail(input: SendEmailInput) {
  const from = process.env.EMAIL_FROM || "Evently <no-reply@evently.local>";
  const resendKey = process.env.RESEND_API_KEY;

  if (resendKey) {
    const resend = new Resend(resendKey);
    await resend.emails.send({ from, to: input.to, subject: input.subject, html: input.html, text: input.text });
    return { provider: "resend" as const };
  }

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: false,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
    await transporter.sendMail({ from, to: input.to, subject: input.subject, html: input.html, text: input.text });
    return { provider: "smtp" as const };
  }

  // Dev fallback: no credentials configured.
  console.log("[email:fallback]", { to: input.to, subject: input.subject });
  return { provider: "console" as const };
}

export function registrationConfirmationEmail(params: {
  eventName: string;
  registrationId: string;
  participantName: string;
  eventDate?: string;
  eventUrl?: string;
}) {
  const name = params.participantName || "there";
  const subject = `Registration confirmed: ${params.eventName}`;
  const html = `
  <div style="font-family:Arial,sans-serif;line-height:1.6;color:#111827;max-width:560px;margin:0 auto;padding:24px">
    <h2 style="margin:0 0 12px">You're registered for ${escapeHtml(params.eventName)}</h2>
    <p>Hi ${escapeHtml(name)}, your registration is confirmed.</p>
    <p style="margin:16px 0;padding:12px 16px;background:#f8fafc;border:1px solid #e5e7eb;border-radius:8px">
      <strong>Registration ID:</strong> ${escapeHtml(params.registrationId)}
      ${params.eventDate ? `<br/><strong>Date:</strong> ${escapeHtml(params.eventDate)}` : ""}
    </p>
    ${params.eventUrl ? `<p><a href="${params.eventUrl}" style="color:#111827">View event page</a></p>` : ""}
    <p style="color:#6b7280;font-size:13px">This is an automated message from Evently.</p>
  </div>`;
  const text = `You're registered for ${params.eventName}\nRegistration ID: ${params.registrationId}`;
  return { subject, html, text };
}

function escapeHtml(v: string) {
  return v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] || c));
}
