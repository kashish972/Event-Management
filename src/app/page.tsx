import Link from "next/link";
import { CalendarDays, ArrowRight, CheckCircle2 } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-slate-200">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2 font-semibold text-slate-900">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white"><CalendarDays className="h-4 w-4" /></div>
            Evently
          </div>
          <div className="flex items-center gap-3">
            <Link href="/admin/login" className="inline-flex h-9 items-center rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50">Admin panel</Link>
            <Link href="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900">Log in</Link>
            <Link href="/register" className="inline-flex h-9 items-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800">Get started</Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-20">
        <div className="max-w-2xl">
          <p className="mb-4 inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">Event management for modern teams</p>
          <h1 className="text-5xl font-semibold tracking-tight text-slate-950 leading-[1.1]">
            Create events. Build pages. <span className="text-slate-500">Collect registrations.</span>
          </h1>
          <p className="mt-6 text-lg leading-8 text-slate-600 max-w-xl">
            Evently helps organizations launch beautiful event landing pages, manage free registrations, and track participants in one clean workspace.
          </p>
          <div className="mt-8 flex items-center gap-3">
            <Link href="/register" className="inline-flex h-11 items-center gap-2 rounded-lg bg-slate-900 px-5 text-sm font-medium text-white hover:bg-slate-800">
              Create your organization <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/login" className="inline-flex h-11 items-center rounded-lg border border-slate-200 px-5 text-sm font-medium text-slate-700 hover:bg-slate-50">
              Sign in
            </Link>
          </div>
          <div className="mt-10 flex flex-col gap-3 text-sm text-slate-600">
            {["No-code event landing page builder", "Dynamic registration forms & free ticket tiers", "Real-time participant tracking and CSV export"].map((t) => (
              <div key={t} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-slate-900" />{t}</div>
            ))}
          </div>
        </div>
        <div className="mt-16 rounded-2xl border border-slate-200 bg-slate-50 p-4 shadow-sm">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-sm font-medium text-slate-900">TechFest 2026</p>
                <p className="text-xs text-slate-500">Published · 128 registrations</p>
              </div>
              <div className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-600/15">Live</div>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {[["Total registrations", "128"], ["Available seats", "72"], ["Ticket categories", "3"]].map(([l, v]) => (
                <div key={l} className="rounded-lg border border-slate-200 p-4">
                  <p className="text-xs text-slate-500">{l}</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">{v}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
