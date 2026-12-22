# LedgerNest Website

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS v4 · Framer Motion · Lucide

```bash
npm run dev     # http://localhost:3000
npm run build && npm start
```

## Where to edit content

| What | File |
| --- | --- |
| Email, WhatsApp, social links, company number, registered office, founder LinkedIn | `lib/site.ts` |
| The four services: copy, deadlines, thresholds, FAQs, images | `lib/services.ts` |
| Onboarding steps (home and Pricing pages) | `lib/onboarding.ts` |
| Site colours and title font | `lib/site-theme.ts` (or use the theme picker below) |
| Brand colours, fonts and animation timings | `app/globals.css` (`@theme`) and `app/layout.tsx` |
| Logo mark | `components/Logo.tsx` and `app/icon.svg` |
| Photography | `public/images/` (replace files, keeping the same names) |

Still to come from the client: company number, registered office and founder LinkedIn (`null` in `lib/site.ts`, so they're hidden until filled in). The founder portrait is `public/images/umaru-kamara.jpeg`. Thresholds and deadlines in `lib/services.ts` reflect 2026 rules and should be reviewed when HMRC or Revenue change them.

## Booking and live chat

- **Cal.com:** the Book a Session page embeds `cal.com/ledgernest/30min` (`components/BookingCalendar.tsx`; the link is in `lib/site.ts`). Every "Book a session" button jumps to it (`/contact#book`). The event's title, host profile and booking questions are edited in Cal.com itself.
- **Tawk.to:** the live chat bubble shows on every page (`components/TawkChat.tsx`; the IDs are in `lib/site.ts`).

Set `NEXT_PUBLIC_SITE_URL` to the live domain so canonical URLs, the sitemap and robots.txt are correct.

## Animations

| Effect | Component |
| --- | --- |
| Hero entrance (CSS only, shows on first paint) with a slow photo zoom | `HomeHero.tsx` |
| Receipts and bank lines that scatter, then settle into a reconciled ledger | `ScatterLedger.tsx` |
| Pinned "how it works" cards that stack as you scroll | `StepCards.tsx` |
| Blocks stacking up behind the CTA | `StackingBlocks.tsx` |
| Footer wordmark that falls into place; click it to scatter the blocks | `FooterWordmark.tsx` |
| Mission bands that drop in and nest | `ChevronBands.tsx` |
| Brick shapes that drop in: the 404 (click to knock it over), the bar charts above the home figures | `Bricks.tsx` |
| Page headlines whose words drop in like bricks (CSS only) | `PageHero.tsx`, `.brick-word` in `app/globals.css` |
| Pricing timeline rail laid brick by brick as you scroll (`bricks` option) | `ProcessTimeline.tsx` |
| Little brick-wall dividers between sections | `BrickDivider.tsx` |
| Scroll-drawn process timeline, parallax photos, count-ups, pointer spotlight cards, software marquee | `ProcessTimeline.tsx`, `ParallaxImage.tsx`, `CountUp.tsx`, `SpotlightCard.tsx`, `Marquee.tsx` |

All of them respect the visitor's reduced-motion setting. Several are adapted from the trivestack-website and consultancy-website projects.

## Photography

From Unsplash (free to use under the Unsplash License). Most came from the HTML prototype; the home hero (`hero-meeting.jpg`), the "Who we help" cards (`who-*.jpg`), the About photo pair (`about-team.jpg`, `about-charts.jpg`) and the Contact chat photo (`contact-phone.jpg`) were added in the rebuild. Replace with the client's own imagery when available.

| Image feature | Component |
| --- | --- |
| "Who we help" cards on the home page: wipe open, staggered, drifting | `AudienceGallery.tsx` |
| About photo pair that fans apart as you scroll | `PhotoFan.tsx` |
| Contact photo with an example chat that types itself out | `ChatPhoto.tsx` |

## Theme picker

While running `npm run dev`, a palette button sits at the bottom left of every page. Pick a preset or any
colour, for the main colour and the accent, to preview it across the whole site, then press **Save as site theme** to write it to
`lib/site-theme.ts`. Presets live in `lib/theme.ts`; the lighter and darker shades are worked out from
one base colour, and the accent's darker shade for text on white is chosen to stay readable. The picker is left out of production builds, so visitors never see it.

The picker's **Title font** row switches the heading font between nine options (loaded in `lib/fonts.ts`, listed with
their weight and letter-spacing in `lib/theme.ts`). Visitors' browsers download only the font that is saved.


## Blog

The blog at `/blog` (with an admin at `/admin`) is ported from the Kene Ikebuaku blog: Neon Postgres for posts,
topics and comments, Vercel Blob for images, a Tiptap editor, comment moderation, Mailchimp sign-ups, an RSS feed
at `/blog/feed.xml` and `/llms.txt`. Until it is set up, the blog pages show their empty states and the home page
leaves out its "Latest from the blog" row.

### Setting it up

1. Copy `.env.example` to `.env.local` and fill it in (the comments in the file say where each value comes from).
   In Vercel: **Storage → Create Database → Neon** (free) and **Storage → Create → Blob** (public), connected to
   the project, add `DATABASE_URL` and `BLOB_READ_WRITE_TOKEN`. Add the admin, session, Mailchimp and SMTP email values
   under **Settings → Environment Variables**.
2. `npm run db:setup` creates the tables, the starting topics and one draft post.
3. Sign in at `/admin` to write, publish, manage topics and approve comments.

**Admin passwords.** Each admin first signs in with `ADMIN_PASSWORD` from the environment. They can then change it
at `/admin/account`, or use "Forgot password?" on the sign-in page to get a one-time reset link by email (needs the
SMTP settings). A password set on the site is stored hashed in the `admin_passwords` table and replaces the
environment one; changing or resetting it signs that admin out on their other devices. If an admin is ever locked
out and email isn't working, delete their row from `admin_passwords` and the environment password works again.

### Where things live

| Part | Files |
| --- | --- |
| Public pages | `app/blog/*` (index, `[slug]`, `topics/[topic]`, `tags/[tag]`, `thank-you`, `feed.xml`) |
| Admin | `app/admin/*`, `components/admin/*` |
| API | `app/api/{posts,tags,upload,comments,subscribe}` |
| Data, auth, sanitising, email, Mailchimp | `lib/server/*` |
| Shared types and starting topics | `lib/blog/*` |
| Article, cards, comments, poll, share bar, pop-up | `components/blog/*` |
| Tables | `db/schema.sql`, `scripts/db-setup.mjs` |
