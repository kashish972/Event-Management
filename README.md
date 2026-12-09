# Evently — Event Management & Registration Platform

Evently is a full-stack event management SaaS where organizations can create events, build no-code landing pages, configure dynamic registration forms, publish public event links, and manage participant registrations from a dashboard.

Built for the Addon Shareware Private Limited hiring assignment (Event Platform).

## Tech Stack

- **Next.js 16 (App Router) + React 19 + TypeScript** — single full-stack codebase (UI + API routes), strong typing, server components for dashboard/data pages.
- **MongoDB Atlas + Mongoose** — flexible document schema fits dynamic landing-page sections and dynamic registration form responses.
- **JWT auth (`jose`) + HTTP-only cookies** — stateless session auth, secure cookie storage.
- **bcryptjs** — password hashing.
- **Zod** — server-side input validation.
- **Tailwind CSS v4** — responsive, consistent UI.
- **Sonner** — notifications.
- **Resend / Nodemailer** — confirmation email delivery (with local console fallback when unconfigured).
- **Cloudinary (optional) / local upload fallback** — image uploads.

## Features Completed (Core)

### 1. Organization registration & authentication
- Organization signup: name, email, phone, password, logo URL, description.
- Login/logout with JWT in HTTP-only cookie.
- Protected dashboard routes (middleware + server-side checks).
- Server-side organization isolation: every org-owned query is scoped by authenticated `orgId` from session (never trusted from client).

### 2. Organization dashboard
- Real DB-backed stats: total events, active (published) events, draft events, total registrations.
- Upcoming events, past events, recent registrations.
- Quick “Create event” action.
- Responsive sidebar/topbar layout, loading/empty states.

### 3. Event creation
- Multi-step create flow: basic info, date/time, location (online/offline), organizer details, media/registration settings.
- Event CRUD (create/list/view/edit/delete).
- Save draft / publish.
- Banner/logo URL + image upload support in event editor.

### 4. Landing page builder (core)
- Visual builder with 3 panes: section list/add/reorder (left), live preview (center), section/theme editor (right).
- Supported sections: Hero, About, Highlights, Schedule, Speakers/Guests, Sponsors, Venue, FAQ, Contact, Registration CTA.
- Add/remove/reorder (up/down), hide/show, edit text/content.
- Theme customization: primary/background/accent colors, font.
- Saves landing-page config as structured JSON in MongoDB.
- Public event page renders dynamically from saved config (no hardcoded per-event page).

### 5. Dynamic registration form builder
- Field types: short text, long text, email, phone, number, dropdown, radio, checkbox, date.
- Per-field: label, field ID, type, placeholder, required, options (choice fields), reorder/add/delete.
- Live form preview.
- Public registration form generated dynamically from saved fields.
- Client + server-side validation (required/email/phone/type/options).

### 6. Ticket categories & capacity
- Multiple free ticket categories per event (name, description, quantity, active).
- Per-event max registrations, registration start/end dates.
- Public page shows categories and remaining seats.
- Server-side enforcement for sold-out category, event limit, closed/unpublished/not-started/deadline-passed.
- Atomic capacity reservation updates (`findOneAndUpdate` conditional increments) with compensating rollback on failure.

### 7. Publishing & public link
- Unique readable slug generated from event name (uniqueness checked).
- Public URL: `/event/[slug]`.
- Publish/unpublish and close/open registrations.
- Public page accessible without login; unpublished events return not found.

### 8. Participant registration
- Public registration flow: view event -> select ticket -> fill dynamic form -> submit.
- Server validates fields, checks availability, reserves capacity, stores registration.
- Unique registration ID generated (e.g. `EVT-2026-...`).
- Stores event/org/ticket/registration ID/responses/timestamp/status.
- Confirmation page shown after success.
- Confirmation email sent (Resend/SMTP) with console fallback when email is not configured.
- Duplicate registration protection (confirmed email per event check + unique partial index).

### 9. Event management dashboard
- Per-event stats: total registrations, per-category counts/capacity/utilization, available seats.
- Participant table: registration ID, name, email, phone, ticket category, date, status.
- Search by name/email/phone/reg ID.
- Filters by ticket category and registration date range.
- View full participant details (including all dynamic responses).
- CSV export of filtered registrations.
- Event actions: edit details, edit landing page, edit form/tickets, close/open registrations, publish/unpublish, cancel, delete.

### 10. Admin panel (Bonus)
- Not implemented.

### 11. UI/UX
- Responsive layouts (mobile/tablet/desktop).
- Client + server validation.
- Loading, empty, and error states.
- Toast notifications and destructive confirmation dialogs.
- Disabled/loading states during submits.

## Project Structure

```text
src/
  app/
    (auth)/login, register
    dashboard/ (overview, events, settings, event detail/builder/form/registrations)
    event/[slug] (public event page)
    registration/success
    api/ (auth, events, public, upload)
  components/
    ui/ dashboard/ page-builder/ form-builder/ registration/
  lib/ (auth, mongodb, validations, email, utils, serializers)
  models/ (Organization, Event, LandingPage, RegistrationForm, TicketCategory, Registration)
  services/ (event.service.ts)
  types/
tests/
```

## Database Schema (summary)

- **Organization**: name, email(unique), phone, passwordHash, logo, description, status, timestamps.
- **Event**: organizationId(ref), name, slug(unique), description/category, schedule, timezone, eventType, venue/onlineUrl, organizer, banner/logo, status, registrationOpen, maxRegistrations, registrationCount, registrationStart/End, timestamps.
- **LandingPage**: eventId(unique ref), template, sections[{id,type,visible,data}], theme, publishedAt.
- **RegistrationForm**: eventId(unique ref), fields[{id,type,label,placeholder,required,options,helpText}].
- **TicketCategory**: eventId(ref), name, description, quantity, registeredCount, isActive.
- **Registration**: eventId(ref), organizationId(ref), ticketCategoryId(ref), registrationId(unique), participantName/Email/Phone, responses(JSON), status, timestamps.

### ER (text)
- Organization 1..* Event
- Event 1..1 LandingPage
- Event 1..1 RegistrationForm
- Event 1..* TicketCategory
- Event 1..* Registration
- TicketCategory 1..* Registration
- Organization 1..* Registration (denormalized for org isolation/reporting)

## Setup (Local)

### Prerequisites
- Node.js 20+
- MongoDB (local) or MongoDB Atlas connection string

### Install
```bash
npm install
```

### Environment
Copy `.env.example` to `.env.local` and fill values:
```bash
cp .env.example .env.local
```

Required:
- `MONGODB_URI`
- `JWT_SECRET`

Optional (feature-specific):
- Cloudinary vars for cloud image uploads (local `/public/uploads` fallback is used when unset)
- Resend/SMTP vars for real email delivery (console fallback when unset)

### Run
```bash
npm run dev
```
Open http://localhost:3000

## Environment Variables

See `.env.example`:
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - JWT signing secret
- `JWT_EXPIRES_IN` - token expiry (e.g. `7d`)
- `NEXT_PUBLIC_APP_URL` - base URL
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` - optional uploads
- `RESEND_API_KEY`, `EMAIL_FROM` - optional email (Resend)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` - optional email (SMTP)

## Test Credentials

No seeded test account is committed. Create one locally:
1. Run the app and open `/register`.
2. Register an organization (example: `Acme Events / organizer@example.com / Password123!`).
3. Use the same credentials at `/login`.

## Scripts

```bash
npm run dev     # start dev server
npm run build   # production build
npm run start   # run production build
npm run lint    # eslint
npm run test    # node test runner (unit tests)
```

## Assumptions

- All tickets/registrations are free (per assignment).
- Registration uniqueness is enforced by participant email per event (confirmed registrations).
- “At least one template” is satisfied with a default configurable template.
- Image upload supports Cloudinary when configured; local file fallback is provided for development.
- Email uses Resend/SMTP when configured; otherwise logs a safe console fallback in dev so registration still completes.
- Concurrency safety for capacity uses atomic conditional MongoDB updates and compensating rollback. Full multi-document transactions require Mongo replica set/transaction-capable deployment.

## Known Issues / Skipped

- **Admin panel (bonus)** not implemented.
- **Bonus features skipped**: QR ticket download, drag-and-drop builder, multiple templates, charts, file-upload form field, multi-image gallery/promo video.
- No end-to-end/integration test suite against a live MongoDB instance (basic unit tests included).
- Next.js 16 shows a middleware deprecation notice in build output (`middleware` -> `proxy` convention); middleware still functions.

## Deployment (Vercel)

1. Push repo to GitHub (do not commit secrets).
2. Import project in Vercel.
3. Set environment variables (`MONGODB_URI`, `JWT_SECRET`, `NEXT_PUBLIC_APP_URL`, optional email/cloudinary).
4. Deploy.

## Demo Walkthrough (suggested)

1. Register organization (`/register`)
2. Create event (`/dashboard/events/new`)
3. Customize landing page (`/dashboard/events/[id]/builder`)
4. Configure form + tickets (`/dashboard/events/[id]/form`)
5. Publish event (`/dashboard/events/[id]`)
6. Open public page (`/event/[slug]`) and register
7. View participants / export CSV (`/dashboard/events/[id]/registrations`)
