# CampusConnect

CampusConnect is a student-first campus marketplace that helps students find trusted, affordable peer services and academic essentials like textbooks and calculators in one organized platform.

_Pilot focus: currently designed and tested with Colby College students as a campus marketplace._

## Live Demo

[View CampusConnect Live](https://campusconnectme.vercel.app)

## Problem

Students often rely on group chats, word of mouth, DMs, and scattered marketplaces to find tutoring, design help, photography, moving help, tech support, laundry help, textbooks, and calculators. That fragmentation hurts **trust**, **affordability**, **organization**, and **clear communication** between buyers and sellers. Many first-year students also find it hard to reach upperclass peers for academic help or to coordinate outside class—CampusConnect is meant to make those matches easier on one trusted surface.

## Solution

CampusConnect brings **peer services** and **academic essentials** into one structured web app: browsable listings, provider profiles, booking and essentials request flows, thread messaging, in-app notifications with sound alerts, unread counts, real-time inbox updates, and ratings after completed work—backed by **Supabase** with **Row Level Security** so data access stays scoped to the right users.

## Key features

- **Student service marketplace** — browse peer services by category; open listing detail and provider profiles  
- **Provider trust** — profiles surface identity and history to support informed decisions  
- **Service request flow** — students submit requests; providers accept or decline  
- **Messaging** — booking-scoped conversation between requester and provider  
- **Notifications** — header bell, unread counts, and targeted inbox invalidation  
- **Ratings & reviews** — after a service is completed, students can leave structured feedback  
- **Academic essentials** — textbooks, calculators, and other items in a dedicated browse experience  
- **Listing modes** — items support **free**, **for sale**, and **rental-style (per-day)** presentation  
- **Essentials requests** — buyers request items; sellers respond in an **essentials inbox**  
- **Inventory control** — sellers can mark essentials unavailable / sold  
- **Security model** — PostgreSQL policies via **Supabase RLS** limit who can read or write each row  

## How users use the app

**Services**

1. Student browses services → opens a provider profile for context  
2. Submits a **service request**  
3. Provider **accepts** or **declines**  
4. Both parties **message** in the booking thread  
5. Work is marked **completed** → requester can leave a **rating/review**  

**Essentials**

1. Student browses textbooks/calculators (and related items)  
2. **Requests** an item; seller **accepts** or **declines**  
3. Students coordinate **campus pickup** outside the payment rail (peer-to-peer)  
4. Seller marks the request **completed** and can mark the listing **unavailable / sold**  

## Tech stack

| Layer | Technology |
|--------|------------|
| Framework | **Next.js** (App Router) |
| UI | **React**, **TypeScript**, **Tailwind CSS** |
| Backend & DB | **Supabase** (**PostgreSQL**, **Auth**, **RLS**) |
| Hosting | **Vercel** (typical) + Supabase project env vars |

## App structure

| Area | Role |
|------|------|
| `app/` | Routes, layouts, server actions, API routes (e.g. health checks) |
| `components/` | Reusable UI: header, notifications, booking cards, essentials cards, forms |
| `lib/` | Data fetching, Supabase helpers, browse/essentials/booking types and parsers |
| `middleware.ts` | Session edge behavior (Supabase SSR / auth refresh path) |
| `supabase/policies/` | Example SQL for RLS and table policies (run in Supabase as needed) |

Notable surfaces: **service** browse and detail under `app/browse/`, **essentials** under `app/essentials/`, **dashboards** (`my-requests`, `my-services`), **account** and **provider** public pages, **notifications** components wired to Supabase-backed inbox patterns.

## Main routes

| Route | Purpose |
|-------|---------|
| `/` | Homepage |
| `/browse` | Browse services |
| `/essentials` | Browse academic essentials |
| `/essentials/new` | List an essential item |
| `/essentials/requests` | Essentials inbox |
| `/list-service` | List a peer service |
| `/my-requests` | Service requests you’ve sent |
| `/my-services` | Provider dashboard |
| `/account` | Account / profile |

Additional flows in the app include **sign-in / sign-up**, **service listing detail** (`/browse/[listingId]`), **public provider profiles** (`/provider/[providerId]`), and **choose listing** (`/choose-listing`) when posting.

## Database tables (Supabase)

| Table | Purpose |
|-------|---------|
| `profiles` | Student/provider identity and display fields keyed to auth users |
| `service_listings` | Peer-offered services (title, category, pricing, active flag, owner) |
| `booking_requests` | Service booking pipeline (status, requester, provider, listing linkage) |
| `booking_messages` | Thread messages tied to a booking request |
| `reviews` | Post-completion ratings/reviews for services |
| `notifications` | In-app notifications (e.g. booking and essentials events) |
| `essentials` | Item listings (type, pricing mode, availability, seller) |
| `essentials_requests` | Buyer requests on essentials (status, buyer, seller, item) |

Exact column names and constraints should match your live Supabase schema; the repo includes **policy examples** under `supabase/policies/` to align RLS with these tables.

## Security (RLS)

Supabase **Row Level Security** is the primary enforcement layer:

- Users **create and edit their own** service and essentials listings where policies allow  
- **Providers** act only on **their** incoming service requests  
- **Sellers** act only on **their** essentials-related requests  
- **Authenticated** users create outbound requests according to policy rules  
- **Public browsing** is limited to listings intended to be visible (e.g. active / available where applicable)  

Always review and deploy policies in the Supabase dashboard for your environment; don’t rely on the client alone.

## Local setup

1. **Clone** the repository  
2. **Install dependencies:** `npm install`  
3. **Environment:** copy `.env.example` to `.env.local` and set:  
	- `NEXT_PUBLIC_SUPABASE_URL`  
	- `NEXT_PUBLIC_SUPABASE_ANON_KEY`  
4. In Supabase: enable **Email** (or your providers), and set **Site URL** + **Redirect URLs** for `http://localhost:3000` (and production when deployed)  
5. **Run the app:** `npm run dev` → open [http://localhost:3000](http://localhost:3000)  

## Try it with two students

To see **both sides** of the marketplace (buyer and seller / requester and provider), use **two separate accounts**. Easiest setup: two browsers (e.g. Chrome + Firefox) or one normal window plus one **incognito/private** window so sessions don’t overwrite each other.

1. **Run the app** — from the project root, `npm run dev`, and confirm Supabase variables in `.env.local` (see **Local setup**).  
2. **Student A** — sign up or sign in at `/sign-up` or `/sign-in`.  
3. **Student B** — in the other browser (or incognito), sign up with a **different email** and sign in.  
4. **Post something (Student A)** — e.g. **List a service** (`/list-service`) or **List an item** (`/essentials/new`). Keep the listing **available / active** so B can see it.  
5. **Discover and request (Student B)** — browse **`/browse`** or **`/essentials`**, open a listing, and submit a **request**. Check the **notification bell** for new activity.  
6. **Respond (Student A)** — open **`/my-services`** (service bookings) or **`/essentials/requests`** (essentials inbox). **Accept** or **decline** the request.  
7. **Collaborate** — on services, use **booking thread messaging** to coordinate; on essentials, coordinate pickup as you would on campus after the request is accepted.  
8. **Close the loop** — move the flow to **completed** where the UI allows (services: completion flow and optional **rating/review**; essentials: seller completes the request and can **mark the item unavailable** when it’s gone).  

Your Supabase project needs the expected **tables and RLS policies** (see `supabase/policies/` for examples) so both users can browse what’s public and mutate only their own data.

## Deployment

Deploy the Next.js app on **Vercel** (or similar). Add the same Supabase variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) in the host’s environment, and update Supabase Auth redirect URLs for your production domain.

## Future improvements

- **Real-time** messaging and presence refinements  
- **Richer search & filters** (full-text, saved searches)  
- **Image uploads** for essentials listings  
- **Tighter mobile** dashboard layouts  
- **Payments** (optional, peer-settled or platform-assisted)  
- **Campus / other schools verification** to strengthen trust  

## Author

**Christian Dwamenah Opoku**

---

*CampusConnect — built for trusted, organized campus exchange.*
