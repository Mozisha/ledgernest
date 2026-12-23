import Image from "next/image";
import { RevealGroup, RevealItem } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

/** Businesses LedgerNest works for, as shown on the client's current site. */
const clients = [
  {
    name: "The Beauty Room London",
    src: "/images/client-beauty-room.jpg",
    // A silver logo on black: shown edge to edge on its own black tile.
    tile: "bg-black",
    fit: "object-cover scale-[1.35]",
  },
  {
    name: "Nessa Cleaning Services",
    src: "/images/client-nessa.jpg",
    tile: "bg-white",
    fit: "object-contain p-6 sm:p-12",
  },
  {
    name: "Blancarauk Aesthetics Studio",
    src: "/images/client-blancarauk.jpg",
    tile: "bg-white",
    fit: "object-contain p-4 sm:p-8",
  },
  {
    name: "Rawr Cosmetics",
    src: "/images/client-rawr-cosmetics.jpg",
    // The logo's own light grey background, so the tile has no visible edge around the image.
    tile: "bg-[#f5f5f5]",
    fit: "object-contain p-4 sm:p-8",
  },
  {
    name: "RR Hair",
    src: "/images/client-rr-hair.jpg",
    // The logo's own pink, so the tile has no visible edge around the image.
    tile: "bg-[#f0d1d7]",
    fit: "object-contain p-4 sm:p-8",
  },
];

export function ClientLogos() {
  return (
    <div className="text-center">
      <SectionHeading
        align="center"
        title={
          <>
            We have worked for several ambitious <em>small businesses like yours.</em>
          </>
        }
        intro="Join the small businesses that trust us with their books and taxes."
      />
      <RevealGroup as="ul" className="mx-auto mt-8 flex max-w-4xl flex-wrap justify-center gap-3 sm:mt-12 sm:gap-6" stagger={0.12}>
        {clients.map((c) => (
          <RevealItem as="li" key={c.name} className="w-[calc((100%-0.75rem)/2)] sm:w-[calc((100%-3rem)/3)]">
            <figure
              className={`group relative aspect-[2/1] overflow-hidden rounded-2xl border border-nest-900/10 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.35)] transition-transform duration-500 ease-premium hover:-translate-y-1 ${c.tile}`}
            >
              <Image
                src={c.src}
                alt={`${c.name} logo`}
                fill
                sizes="(min-width: 640px) 290px, 50vw"
                className={`${c.fit} transition-transform duration-700 ease-premium`}
              />
              <figcaption className="sr-only">{c.name}</figcaption>
            </figure>
          </RevealItem>
        ))}
      </RevealGroup>
    </div>
  );
}
