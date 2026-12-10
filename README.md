# Evently — Event Management & Registration Platform

Evently is a small SaaS-style app I built where an organization can create an event, design its public landing page without touching code, set up its own registration form, publish a public link, and then track who signed up.

This was built as my submission for the Addon Shareware Private Limited hiring assignment (Event Platform).

## Stack and why I picked it

- **Next.js 16 (App Router) + React 19 + TypeScript** — one codebase for both the UI and the API routes. Server components handle most of the dashboard/data loading, which keeps the client bundles small.
- **MongoDB + Mongoose** — landing page sections and registration form answers are all pretty dynamic, so a document store was easier than fighting a rigid relational schema.
- **JWT (`jose`) in an HTTP-only cookie** — keeps auth stateless; no server-side session store to manage.
- **bcryptjs** for password hashing, **Zod** for validating input on the server.
- **Tailwind CSS v4** and **Sonner** for the UI and toasts.
- **Resend / Nodemailer** for confirmation emails, with a console fallback when nothing is configured (so local runs still work).
- **Cloudinary** for uploads when configured, otherwise files just go to local disk.

## What works

### Organization accounts
Signup collects name, email, phone, password, and an optional logo/description. Login sets a JWT cookie; logout clears it. Dashboard routes are guarded both by middleware and by a server-side check. Every org-owned query is scoped by the `orgId` from the session, so one org can't peek at another's data by fiddling with IDs on the client.

### Dashboard overview
Real stats pulled from the DB (total events, published, drafts, registrations), plus upcoming/past events and recent signups. Standard loading and empty states.

### Creating events
A multi-step form walks through the basics, date/time, online vs. offline location, organizer info, and media/registration settings. Events can be saved as drafts or published, and edited or deleted later.

### Landing page builder
This is the part I spent the most time on. It's a three-pane editor: section list on the left, live preview in the middle, and the editor for the selected section/theme on the right. The available sections are Hero, About, Highlights, Schedule, Speakers, Sponsors, Venue, FAQ, Contact, and a registration CTA. You can add, remove, reorder (up/down), hide, and edit them. Theme lets you set primary/background/accent colors and a font. Everything is saved as structured JSON on the `LandingPage` document, and the public page renders straight from that config — there's no hardcoded template per event.

### Registration form builder
Supports short/long text, email, phone, number, dropdown, radio, checkbox, and date fields. Each field has a label, ID, type, placeholder, required flag, options (for choice fields), and help text. Fields can be reordered, added, and deleted, with a live preview. The public form is generated from the saved config, and validation runs on both the client and the server.

### Tickets and capacity
Each event can have multiple free ticket categories (name, description, quantity, active flag), plus event-level start/end dates and a max registration count. The public page shows remaining seats. On submit the server checks sold-out categories, the overall limit, whether registrations are closed/unpublished/not-yet-open/deadline-passed, and then reserves a seat. Capacity uses an atomic conditional `findOneAndUpdate` increment with a rollback if something downstream fails, so concurrent signups don't oversell.

### Publishing and the public link
Each event gets a readable slug derived from its name (with a uniqueness check). Published events live at `/event/[slug]` and don't require login. Unpublished events 404.

### Registration
Public flow is: view event → pick a ticket → fill the dynamic form → submit. The server validates the answers, checks availability, reserves capacity, and stores the registration with a generated ID (like `EVT-2026-...`). A confirmation page shows on success, and an email is sent if Resend/SMTP is configured (otherwise it just logs). Duplicate submissions are blocked by a confirmed-email-per-event check plus a unique partial index.

### Managing registrations
For each event there's a stats view (totals, per-category counts/capacity/utilization, available seats) and a participant table showing registration ID, name, email, phone, ticket, date, and status. You can search by name/email/phone/reg ID, filter by category and date range, open the full participant record (including all their form answers), and export the filtered list to CSV. Event-level actions live here too: edit details, edit the landing page, edit the form/tickets, open/close registrations, publish/unpublish, cancel, or delete.

### Admin panel (bonus)
There's a separate admin login at `/admin/login` using its own session cookie, with credentials coming from `ADMIN_EMAIL` and `ADMIN_PASSWORD` env vars. The dashboard at `/admin/dashboard` is protected by middleware and a server-side check, and shows platform-wide stats (total orgs, events, and confirmed registrations). From there you can browse organizations (activate/deactivate them) and events across all orgs (take them down or restore to draft). The home page has an "Admin panel" button that links to the login.

### UI / UX
Responsive layouts, validation on both sides, loading/empty/error states, toasts, and proper disabled states while things submit. Destructive builder actions like replacing a template use an in-app modal rather than the browser's `alert`/`confirm`.

## Project structure

```text
src/
  app/
    (auth)/login, register
    admin/            admin login + dashboard
    dashboard/        overview, events, settings, and per-event builder/form/registrations
    event/[slug]      public event page
    registration/success
    api/              auth, admin, events, public, upload
  components/
    ui/ dashboard/ admin/ page-builder/ form-builder/ registration/
  lib/                auth, admin-auth, mongodb, validations, email, utils, serializers
  models/             Organization, Event, LandingPage, RegistrationForm, TicketCategory, Registration
  services/           event.service.ts
  types/
tests/
```

## Data model (summary)

- **Organization** — name, unique email, phone, password hash, logo, description, status.
- **Event** — org ref, name, unique slug, schedule/timezone, type (online/offline), venue or URL, organizer, banner/logo, status, registration open flag, max registrations, current count, registration window.
- **LandingPage** — one per event; template, sections (id/type/visible/data), theme, published timestamp.
- **RegistrationForm** — one per event; a list of fields with type/label/placeholder/required/options/help text.
- **TicketCategory** — event ref; name, description, quantity, registered count, active flag.
- **Registration** — event/org/ticket refs, unique registration ID, participant name/email/phone, raw JSON responses, status, timestamps.

Relationships are straightforward: an Organization has many Events; each Event has exactly one LandingPage and one RegistrationForm, many TicketCategories, and many Registrations. A Registration belongs to one TicketCategory. I also denormalize `organizationId` onto registrations to make org-scoped reporting simpler.

## Running it locally

You'll need Node 20+ and either a local MongoDB or an Atlas connection string.

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Then open http://localhost:3000.

### Environment variables

Required:
- `MONGODB_URI`
- `JWT_SECRET`

Required only for the bonus admin panel:
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

Optional, feature-specific:
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — cloud uploads (falls back to `/public/uploads` when unset)
- `RESEND_API_KEY`, `EMAIL_FROM` — email via Resend
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` — email via SMTP
- `JWT_EXPIRES_IN` — token lifetime (defaults to something sane)
- `NEXT_PUBLIC_APP_URL` — base URL used for links

If email isn't configured, registrations still complete and the email content is logged to the console instead.

## Test accounts

I didn't commit any seeded data. Just create your own:

1. Run the app and open `/register`.
2. Create an org (for example `Acme Events / organizer@example.com / Password123!`).
3. Log in with those credentials at `/login`.

For the admin panel, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env.local`, then sign in at `/admin/login` (or click **Admin panel** on the home page).

## Scripts

```bash
npm run dev     # dev server
npm run build   # production build
npm run start   # run the production build
npm run lint    # eslint
npm run test    # unit tests (node test runner)
```

## Assumptions I made

- All tickets are free, as the assignment described.
- Duplicate-registration protection is based on participant email per event (confirmed registrations only).
- "At least one template" is satisfied by a single default template that's fully configurable.
- Image uploads use Cloudinary when configured and local disk otherwise, mainly so development doesn't depend on external services.
- Email is best-effort: if it isn't configured, we log instead of blocking the registration.
- Capacity safety relies on atomic conditional updates plus a compensating rollback rather than full multi-document transactions, since those need a replica set. On a single-node dev Mongo, this is the pragmatic choice.

## Known gaps

- **Admin panel is partial (bonus scope)**. It covers login, platform stats, org activation/deactivation, and event takedown/restore. It doesn't have richer moderation flows, audit logs, or pagination/search for big datasets.
- **Other bonus items are partial or skipped**: QR ticket download, drag-and-drop section reordering (up/down works), more than the basic preset templates, fancy charts, a file-upload form field, and multi-image gallery / promo video.
- There's no end-to-end or integration test suite against a live MongoDB; only some unit tests are included.
- Next.js 16 prints a middleware deprecation notice during build (the `middleware` → `proxy` rename). Middleware still works fine; I left it as-is.

## Deploying to Vercel

1. Push the repo to GitHub (don't commit secrets).
2. Import it in Vercel.
3. Add the env vars — `MONGODB_URI`, `JWT_SECRET`, `NEXT_PUBLIC_APP_URL`, plus email/Cloudinary vars if you want those features.
4. Deploy.

## Suggested demo path

1. Register an org at `/register`.
2. Create an event at `/dashboard/events/new`.
3. Customize the landing page at `/dashboard/events/[id]/builder`.
4. Set up the form and tickets at `/dashboard/events/[id]/form`.
5. Publish it from `/dashboard/events/[id]`.
6. Open `/event/[slug]` and register.
7. Check participants and export CSV at `/dashboard/events/[id]/registrations`.
8. (Bonus) Sign in at `/admin/login` to review platform stats and manage orgs/events at `/admin/dashboard`.
