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

## Contact form

Validated in the browser and again on the server (`app/contact/actions.ts`). To deliver enquiries, set `CONTACT_WEBHOOK_URL` to an endpoint that accepts JSON (Formspree, Make, Zapier, a Slack webhook). Without it, enquiries are only logged on the server. Links like `/contact?service=tax-filing` pre-select the topic.

Each successful enquiry is also saved in **Tawk.to** (as on the old site): the visitor's name, email and phone become a contact, and the topic and message are logged on it as a `contact-form` event (`components/tawk.ts`). This happens in the visitor's browser, so an ad blocker can stop it; the webhook above is the reliable copy.

## Booking and live chat

- **Cal.com:** the Book a Session page embeds `cal.com/ledgernest/30min` (`components/BookingCalendar.tsx`; the link is in `lib/site.ts`). Every "Book a session" button jumps to it (`/contact#book`). The event's title, host profile and booking questions are edited in Cal.com itself.
- **Tawk.to:** the live chat bubble shows on the home page only (`components/TawkChat.tsx`; the IDs are in `lib/site.ts`). It also loads, hidden, on the contact page so form enquiries can be saved to it.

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
| Brick shapes that drop in: the contact form's "sent" tick, the 404 (click to knock it over), the bar charts above the home figures | `Bricks.tsx` |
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

