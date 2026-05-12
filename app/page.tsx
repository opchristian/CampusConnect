import type { Metadata } from "next";
import Link from "next/link";
import { SectionInner } from "@/components/section-inner";
import { SiteHeader } from "@/components/site-header";
import {
  getMockProviderProfile,
  getProviderIdByName,
} from "@/lib/provider/mock-providers";
import { formatProviderRatingSummary } from "@/lib/provider/format-provider-rating-summary";
import { cardPrimaryCtaClass } from "@/lib/ui/card-primary-cta-class";
import { textLinkIndigoInlineSm } from "@/lib/ui/text-link-indigo";
import { providerInitials } from "@/lib/provider-initials";

export const metadata: Metadata = {
  title: "CampusConnect — Student-first, budget-conscious campus marketplace",
  description:
    "CampusConnect helps students find trusted, budget-conscious services and academic essentials from peers — with provider profiles, campus meetups, and clear pricing in one place.",
};

type Category = {
  name: string;
  description: string;
  icon: string;
  accent: string;
};

type Listing = {
  title: string;
  provider: string;
  category: string;
  price: string;
  tag: string;
  availability?: string;
  /** Optional peer-price / value hint for featured cards. */
  peerTag?: string;
};

type HowStep = {
  step: number;
  title: string;
  description: string;
  icon: string;
};

const categories: Category[] = [
  {
    name: "Tutoring",
    description: "STEM, writing, languages — crush the next exam.",
    icon: "📚",
    accent: "from-violet-500/20 to-fuchsia-500/10",
  },
  {
    name: "Design",
    description: "Logos, posters, and club branding that pops.",
    icon: "✨",
    accent: "from-sky-500/20 to-cyan-500/10",
  },
  {
    name: "Photography",
    description: "Headshots, events, and portfolio sessions.",
    icon: "📷",
    accent: "from-amber-500/20 to-orange-500/10",
  },
  {
    name: "Moving help",
    description: "Dorm moves and storage runs without the stress.",
    icon: "📦",
    accent: "from-emerald-500/20 to-teal-500/10",
  },
  {
    name: "Tech support",
    description: "Repairs, builds, and “why won’t Wi‑Fi work?”",
    icon: "💻",
    accent: "from-blue-500/20 to-indigo-500/10",
  },
  {
    name: "Laundry help",
    description: "Wash, fold, and pickup when midterms hit.",
    icon: "🧺",
    accent: "from-rose-500/20 to-pink-500/10",
  },
];

const featuredListings: Listing[] = [
  {
    title: "Calculus II — weekly review",
    provider: "Mike M.",
    category: "Tutoring",
    price: "From $25/hr",
    tag: "Verified student",
    availability: "Evenings",
    peerTag: "Peer-priced",
  },
  {
    title: "Event photography (2 hr)",
    provider: "Stanford P.",
    category: "Photography",
    price: "$120 flat",
    tag: "Same-week slots",
    availability: "Weekends",
  },
  {
    title: "Laptop tune-up & malware sweep",
    provider: "Kelvin R.",
    category: "Tech support",
    price: "$45",
    tag: "Campus pickup",
    availability: "24h turnaround",
    peerTag: "Budget-friendly",
  },
  {
    title: "Poster + Instagram story pack",
    provider: "Austin T.",
    category: "Design",
    price: "From $60",
    tag: "Fast turnaround",
    availability: "3 slots left",
  },
];

const howItWorksSteps: HowStep[] = [
  {
    step: 1,
    title: "Browse with trust + budget in mind",
    description:
      "Filter by category, open full provider profiles when you want more context, and spot budget-friendly tags — all on your campus.",
    icon: "🔎",
  },
  {
    step: 2,
    title: "Message & book in one thread",
    description:
      "Agree on scope, time, and a fair price for a student budget. Keep everything in one place.",
    icon: "💬",
  },
  {
    step: 3,
    title: "Meet on campus, pay your peer",
    description:
      "Show up in a public spot, get the help you need, then pay securely. Ratings keep the community honest.",
    icon: "🤝",
  },
];

function SectionHeading({
  eyebrow,
  title,
  subtitle,
  titleId,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  /** When set, ties `aria-labelledby` on the parent section to this heading. */
  titleId?: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-sm font-semibold tracking-wide text-indigo-600 uppercase dark:text-indigo-400">
        {eyebrow}
      </p>
      <h2
        id={titleId}
        className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50"
      >
        {title}
      </h2>
      <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
        {subtitle}
      </p>
    </div>
  );
}

export default function Home() {
  return (
    <div className="min-h-full bg-zinc-950 font-sans text-zinc-50">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg dark:focus:bg-zinc-900"
      >
        Skip to main content
      </a>

      <SiteHeader />

      <main id="main-content">
        {/* Hero */}
        <section
          aria-labelledby="hero-heading"
          className="relative overflow-hidden border-b border-zinc-200/80 dark:border-zinc-800/80"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(99,102,241,0.22),transparent)] dark:bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(129,140,248,0.18),transparent)]"
          />
          <SectionInner>
            <div className="relative py-16 sm:py-24 lg:py-28">
              <div className="mx-auto max-w-3xl text-center">
                <p className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/80 px-3 py-1 text-xs font-medium text-indigo-700 shadow-sm backdrop-blur-sm dark:border-indigo-500/30 dark:bg-zinc-900/80 dark:text-indigo-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Trust, access, and peer-friendly pricing
                </p>
                <h1
                  id="hero-heading"
                  className="mt-6 text-4xl font-semibold tracking-tight text-balance text-zinc-900 sm:text-5xl sm:leading-tight dark:text-white"
                >
                  An{" "}
                  <span className="bg-linear-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-400">
                    affordable, student-first
                  </span>{" "}
                  campus marketplace
                </h1>
                <p className="mt-5 text-lg leading-relaxed text-pretty text-zinc-600 sm:text-xl dark:text-zinc-400">
                  CampusConnect helps you find trusted, budget-conscious services and
                  essential academic items from peers on campus — with optional full
                  profiles so you know who you are meeting before you message.
                </p>
                <div className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                  <Link
                    href="/browse"
                    className="inline-flex h-12 items-center justify-center rounded-full bg-indigo-600 px-8 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500"
                  >
                    Browse all services
                  </Link>
                  <Link
                    href="#categories"
                    className="inline-flex h-12 items-center justify-center rounded-full border border-zinc-300 bg-white/80 px-8 text-sm font-semibold text-zinc-800 backdrop-blur-sm transition hover:border-zinc-400 hover:bg-white dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-100 dark:hover:border-zinc-600 dark:hover:bg-zinc-900"
                  >
                    Explore categories
                  </Link>
                </div>
                <dl className="mt-14 grid grid-cols-3 gap-6 border-t border-zinc-200/80 pt-10 text-center dark:border-zinc-800/80 sm:gap-10">
                  <div>
                    <dt className="text-xs font-medium text-zinc-500 uppercase dark:text-zinc-500">
                      Vetted peers
                    </dt>
                    <dd className="mt-1 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-white">
                      100%
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-zinc-500 uppercase dark:text-zinc-500">
                      Avg. response
                    </dt>
                    <dd className="mt-1 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-white">
                      &lt; 2h
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-zinc-500 uppercase dark:text-zinc-500">
                      Peer access
                    </dt>
                    <dd className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-white">
                      On campus
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </SectionInner>
        </section>

        {/* 1. Service categories */}
        <section
          id="categories"
          aria-labelledby="categories-heading"
          className="border-b border-zinc-200/80 py-16 sm:py-20 dark:border-zinc-800/80"
        >
          <SectionInner>
            <SectionHeading
              titleId="categories-heading"
              eyebrow="What students need most"
              title="Service categories"
              subtitle="From tutoring to tech help, pick a path that fits your course load and your budget. Many providers have a full profile with bio, zone, and all their listings."
            />
            <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((cat) => (
                <li key={cat.name}>
                  <Link
                    href={`/browse?category=${encodeURIComponent(cat.name)}`}
                    className="group flex h-full flex-col rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-indigo-500/40"
                  >
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl bg-linear-to-br text-2xl ${cat.accent}`}
                    >
                      <span aria-hidden>{cat.icon}</span>
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-zinc-900 group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-300">
                      {cat.name}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {cat.description}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                      View providers
                      <span
                        aria-hidden
                        className="transition group-hover:translate-x-0.5"
                      >
                        →
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </SectionInner>
        </section>

        {/* 2. Featured listings preview */}
        <section
          id="featured"
          aria-labelledby="featured-heading"
          className="border-b border-zinc-200/80 bg-white py-16 sm:py-20 dark:border-zinc-800/80 dark:bg-zinc-900/40"
        >
          <SectionInner>
            <SectionHeading
              titleId="featured-heading"
              eyebrow="Hand-picked for quality"
              title="Featured listings"
              subtitle="Real skills, peer-appropriate prices. The violet “Full profile” tag means you can read their full bio and see every service in one place."
            />
            <div className="mt-4 flex justify-end">
              <Link href="/browse" className={textLinkIndigoInlineSm}>
                View all →
              </Link>
            </div>
            <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredListings.map((item) => {
                const profileId = getProviderIdByName(item.provider);
                const mockProfile = profileId
                  ? getMockProviderProfile(profileId)
                  : undefined;
                const ratingLine = formatProviderRatingSummary(
                  mockProfile?.average_rating ?? null,
                  mockProfile?.total_reviews ?? null,
                );
                return (
                <li key={item.title}>
                  <article className="flex h-full flex-col rounded-2xl border border-zinc-200 bg-zinc-50/50 p-5 transition hover:border-indigo-200/80 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950/50 dark:hover:border-indigo-500/30">
                    <div className="flex items-start gap-3">
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white shadow-sm"
                        aria-hidden
                      >
                        {providerInitials(item.provider)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
                            {item.category}
                          </span>
                          {item.peerTag ? (
                            <span className="rounded-full bg-emerald-100/90 px-2.5 py-0.5 text-xs font-medium text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200">
                              {item.peerTag}
                            </span>
                          ) : null}
                          {profileId ? (
                            <span className="rounded-full bg-violet-100/90 px-2.5 py-0.5 text-xs font-medium text-violet-900 dark:bg-violet-950/50 dark:text-violet-200">
                              Full profile
                            </span>
                          ) : null}
                        </div>
                        <h3 className="mt-2 text-base font-semibold leading-snug text-zinc-900 dark:text-white">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
                          with{" "}
                          {profileId ? (
                            <Link
                              href={`/provider/${profileId}`}
                              className="font-medium text-indigo-600 underline-offset-2 transition hover:underline dark:text-indigo-400"
                            >
                              {item.provider}
                            </Link>
                          ) : (
                            item.provider
                          )}
                        </p>
                        <p className="mt-1 text-sm font-medium text-amber-700 dark:text-amber-400">
                          {ratingLine}
                        </p>
                      </div>
                    </div>
                    <p className="mt-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {item.price}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500 dark:text-zinc-500">
                      <span>{item.tag}</span>
                      {item.availability ? (
                        <>
                          <span aria-hidden className="text-zinc-300 dark:text-zinc-600">
                            ·
                          </span>
                          <span className="font-medium text-zinc-600 dark:text-zinc-400">
                            {item.availability}
                          </span>
                        </>
                      ) : null}
                    </div>
                    <Link href="#cta" className={cardPrimaryCtaClass}>
                      Message provider
                    </Link>
                  </article>
                </li>
              );
              })}
            </ul>
          </SectionInner>
        </section>

        {/* 3. Academic essentials */}
        <section
          id="essentials"
          aria-labelledby="essentials-heading"
          className="border-b border-zinc-200/80 py-14 sm:py-16 dark:border-zinc-800/80"
        >
          <SectionInner>
            <SectionHeading
              titleId="essentials-heading"
              eyebrow="Course materials"
              title="Academic essentials"
              subtitle="Resale, borrow, and low-cost options for textbooks and calculators. Same peer-trust idea as services — know who you are meeting on campus."
            />
            <div className="mt-10 grid gap-4 lg:grid-cols-3">
              <div className="rounded-2xl border border-zinc-200 bg-linear-to-br from-zinc-100 to-white p-6 dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-950 lg:col-span-1">
                <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                  Why it lives here
                </p>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Services and provider profiles stay center stage — and when you need
                  a book or a calc at a student-friendly price, you can still transact
                  with people you can recognize on campus, not a random account online.
                </p>
                <ul className="mt-4 space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
                  <li className="flex gap-2">
                    <span className="text-emerald-600 dark:text-emerald-400">✓</span>
                    Borrow, rent, and resale — not just full retail
                  </li>
                  <li className="flex gap-2">
                    <span className="text-emerald-600 dark:text-emerald-400">✓</span>
                    ISBN-friendly search (coming soon)
                  </li>
                  <li className="flex gap-2">
                    <span className="text-emerald-600 dark:text-emerald-400">✓</span>
                    Pickup spots near dorms & libraries
                  </li>
                </ul>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 lg:col-span-2">
                <article className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50">
                  <span className="text-2xl" aria-hidden>
                    📖
                  </span>
                  <h3 className="mt-3 text-lg font-semibold text-zinc-900 dark:text-white">
                    Textbooks
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    Course books at student-friendly prices — resales, short borrows,
                    and semester options so you are not funding the full sticker at
                    the campus store.
                  </p>
                  <Link
                    href="/essentials?type=textbook"
                    className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-zinc-900 text-sm font-semibold text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
                  >
                    Browse books
                  </Link>
                </article>
                <article className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50">
                  <span className="text-2xl" aria-hidden>
                    🧮
                  </span>
                  <h3 className="mt-3 text-lg font-semibold text-zinc-900 dark:text-white">
                    Calculators
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    The models your syllabus actually allows — often resale or
                    short-term rent so you are not overbuying for one exam.
                  </p>
                  <Link
                    href="/essentials?type=calculator"
                    className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white transition hover:bg-indigo-500"
                  >
                    TI‑84 & more
                  </Link>
                </article>
                <article className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50 sm:col-span-2 xl:col-span-1">
                  <span className="text-2xl" aria-hidden>
                    🎒
                  </span>
                  <h3 className="mt-3 text-lg font-semibold text-zinc-900 dark:text-white">
                    Everything else
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    Lab gear, lockers supplies, peripherals, and dorm essentials —
                    filtered under &ldquo;Other&rdquo; when it is not a book or calculator.
                  </p>
                  <Link
                    href="/essentials?type=other"
                    className="mt-5 inline-flex h-10 items-center justify-center rounded-full border border-zinc-200 bg-white text-sm font-semibold text-zinc-900 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                  >
                    Browse other items
                  </Link>
                </article>
              </div>
            </div>
          </SectionInner>
        </section>

        {/* 4. How CampusConnect works */}
        <section
          id="how-it-works"
          aria-labelledby="how-heading"
          className="border-b border-zinc-200/80 bg-white py-16 sm:py-20 dark:border-zinc-800/80 dark:bg-zinc-900/40"
        >
          <SectionInner>
            <SectionHeading
              titleId="how-heading"
              eyebrow="Simple from day one"
              title="How CampusConnect works"
              subtitle="Convenience and trust, with room for student budgets — not sketchy DMs across five different apps."
            />
            <div className="relative mt-14">
              <div
                aria-hidden
                className="pointer-events-none absolute top-8 left-[calc(16.666%-1px)] hidden h-0.5 w-[calc(66.666%-0.5rem)] bg-linear-to-r from-indigo-200 via-violet-200 to-fuchsia-200 lg:block dark:from-indigo-900 dark:via-violet-900 dark:to-fuchsia-900"
              />
              <ol className="relative grid gap-8 lg:grid-cols-3 lg:gap-6">
              {howItWorksSteps.map((s, i) => (
                <li key={s.step} className="relative">
                  <div className="flex h-full flex-col rounded-2xl border border-zinc-200 bg-zinc-50/80 p-6 text-center lg:text-left dark:border-zinc-800 dark:bg-zinc-950/50">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-500 to-violet-600 text-xl text-white shadow-md shadow-indigo-500/20 lg:mx-0">
                      <span aria-hidden>{s.icon}</span>
                    </div>
                    <p className="mt-4 text-xs font-bold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
                      Step {s.step}
                      {i < howItWorksSteps.length - 1 ? (
                        <span className="sr-only">; then</span>
                      ) : null}
                    </p>
                    <h3 className="mt-1 text-lg font-semibold text-zinc-900 dark:text-white">
                      {s.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {s.description}
                    </p>
                  </div>
                </li>
              ))}
              </ol>
            </div>
            <p className="mt-10 text-center text-sm text-zinc-500 dark:text-zinc-500">
              Heads up: always meet in public campus spaces for first-time bookings.
            </p>
          </SectionInner>
        </section>

        {/* CTA */}
        <section id="cta" className="py-16 sm:py-24" aria-labelledby="cta-heading">
          <SectionInner>
            <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-indigo-600 via-violet-600 to-fuchsia-600 px-6 py-14 text-center shadow-xl sm:px-12 sm:py-16">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-40 mix-blend-overlay"
                style={{
                  backgroundImage:
                    "url(\"data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23fff' fill-opacity='0.08'%3E%3Cpath d='M0 40L40 0H20L0 20M40 40V20L20 40'/%3E%3C/g%3E%3C/svg%3E\")",
                }}
              />
              <div className="relative mx-auto max-w-2xl">
                <h2
                  id="cta-heading"
                  className="text-3xl font-semibold tracking-tight text-white sm:text-4xl"
                >
                  Ready to post on CampusConnect?
                </h2>
                <p className="mt-4 text-base leading-relaxed text-indigo-100 sm:text-lg">
                  List a service, textbook, calculator, or campus essential in minutes.
                  Keep requests, messages, and pickups organized in one student-first
                  marketplace.
                </p>
                <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:justify-center">
                  <Link
                    href="/choose-listing"
                    className="inline-flex h-12 items-center justify-center rounded-full bg-white px-8 text-sm font-semibold text-indigo-700 shadow-lg transition hover:bg-indigo-50"
                  >
                    Post a listing
                  </Link>
                  <Link
                    href="/browse"
                    className="inline-flex h-12 items-center justify-center rounded-full border border-white/40 bg-white/10 px-8 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/15"
                  >
                    Browse listings
                  </Link>
                </div>
              </div>
            </div>
          </SectionInner>
        </section>
      </main>

      {/* 5. Footer */}
      <footer
        className="border-t border-zinc-200/80 bg-zinc-100/50 dark:border-zinc-800/80 dark:bg-zinc-900/30"
        role="contentinfo"
      >
        <SectionInner>
          <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            <div className="lg:col-span-1">
              <Link href="/" className="inline-flex items-center gap-2 font-semibold">
                <span
                  aria-hidden
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-linear-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white"
                >
                  CC
                </span>
                CampusConnect
              </Link>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Student-first campus marketplace. Find trusted, budget-conscious
                services and course essentials from peers you can meet on campus.
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-500">
                Browse
              </p>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link
                    href="/browse"
                    className="text-zinc-600 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                  >
                    Browse services
                  </Link>
                </li>
                <li>
                  <Link
                    href="/essentials"
                    className="text-zinc-600 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                  >
                    Academic essentials
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-500">
                Post
              </p>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link
                    href="/#how-it-works"
                    className="text-zinc-600 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                  >
                    How it works
                  </Link>
                </li>
                <li>
                  <Link
                    href="/list-service"
                    className="text-zinc-600 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                  >
                    List a service
                  </Link>
                </li>
                <li>
                  <Link
                    href="/essentials/new"
                    className="text-zinc-600 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                  >
                    List an item
                  </Link>
                </li>
                <li>
                  <Link
                    href="/essentials/requests"
                    className="text-zinc-600 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                  >
                    Essentials inbox
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="flex flex-col items-center justify-between gap-4 border-t border-zinc-200/80 py-6 text-sm text-zinc-500 sm:flex-row dark:border-zinc-800/80 dark:text-zinc-500">
            <p>© {new Date().getFullYear()} CampusConnect. All rights reserved.</p>
            <p className="text-center sm:text-right">
              Made for students — built for trusted campus exchange
            </p>
          </div>
        </SectionInner>
      </footer>
    </div>
  );
}
