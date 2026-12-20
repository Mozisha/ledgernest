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
];

export function ClientLogos() {
  return (
    <div className="text-center">
      <SectionHeading
        align="center"
        title={
          <>
            We have worked for several ambitious <em>SMBs like yours.</em>
          </>
        }
        intro="Join the SMBs that trust us with their books and taxes."
      />
      <RevealGroup as="ul" className="mx-auto mt-8 sm:mt-12 grid max-w-3xl grid-cols-2 gap-3 sm:gap-6" stagger={0.12}>
        {clients.map((c) => (
          <RevealItem as="li" key={c.name}>
            <figure
              className={`group relative aspect-[2/1] overflow-hidden rounded-2xl border border-nest-900/10 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.35)] transition-transform duration-500 ease-premium hover:-translate-y-1 ${c.tile}`}
            >
              <Image
                src={c.src}
                alt={`${c.name} logo`}
                fill
                sizes="(min-width: 640px) 384px, 100vw"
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
