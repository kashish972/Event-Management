import Link from "next/link";
import { CheckCircle2, Download } from "lucide-react";

export default async function RegistrationSuccessPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const rid = typeof sp.rid === "string" ? sp.rid : "";
  const event = typeof sp.event === "string" ? sp.event : "";
  const name = typeof sp.name === "string" ? sp.name : "";
  const slug = typeof sp.slug === "string" ? sp.slug : "";

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-sm text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-600/15">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight text-slate-900">Registration confirmed</h1>
        <p className="mt-2 text-sm text-slate-600">
          {name ? `Thanks, ${name}. ` : "Thanks! "}Your spot has been reserved{event ? ` for ${event}` : ""}.
        </p>
        {rid && (
          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Registration ID</p>
            <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{rid}</p>
          </div>
        )}
        <p className="mt-6 text-sm text-slate-500">A confirmation email will be sent if an email address was provided and email delivery is configured.</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {rid && <a href={`/api/public/registrations/${encodeURIComponent(rid)}/ticket`} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800"><Download className="h-4 w-4" />Download ticket (QR)</a>}
          {slug && <Link href={`/event/${slug}`} className="inline-flex h-10 items-center rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50">Back to event</Link>}
          <Link href="/" className="inline-flex h-10 items-center rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50">Go to Evently</Link>
        </div>
      </div>
    </div>
  );
}
