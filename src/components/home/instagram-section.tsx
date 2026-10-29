import Image from "next/image";
import { InstagramIcon } from "@/components/icons";
import { SectionHeading } from "@/components/site/section-heading";
import type { ProductCardData } from "@/lib/data/types";

function handleFromUrl(url: string): string | null {
  const match = url.match(/instagram\.com\/([A-Za-z0-9._]+)/);
  return match ? `@${match[1]}` : null;
}

export function InstagramSection({ instagramUrl, products }: { instagramUrl: string | null; products: ProductCardData[] }) {
  const handle = instagramUrl ? handleFromUrl(instagramUrl) : null;
  const tiles = products.filter((p) => p.image).slice(0, 6);

  return (
    <section aria-labelledby="instagram-title" className="mx-3 rounded-[32px] sm:mx-4 sm:rounded-[44px] bg-pink-soft py-16 sm:py-20">
      <div className="container-page grid items-center gap-10 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <SectionHeading
            id="instagram-title"
            eyebrow="Instagram"
            title="Follow the crunch"
            intro="New snacks, festive specials and behind-the-scenes crunch — straight from our kitchen to your feed."
            snack="mathri"
          />
          {instagramUrl ? (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-ink px-6 font-bold text-cream sticker press"
            >
              <InstagramIcon /> Follow {handle ?? "us"} on Instagram
            </a>
          ) : (
            <p className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 font-bold sticker-sm">
              <InstagramIcon /> Our Instagram is coming soon
            </p>
          )}
        </div>
        <ul className="grid grid-cols-3 gap-2 sm:gap-3" data-reveal aria-label="Snack photos">
          {tiles.map((p, i) => (
            <li
              key={p.id}
              className={`relative aspect-square overflow-hidden rounded-[22px] shadow-[var(--shadow-sticker)] ring-4 ring-white ${i % 2 ? "rotate-2" : "-rotate-2"}`}
            >
              <Image src={p.image!.url} alt={p.image!.alt} fill sizes="(min-width: 1024px) 200px, 33vw" className="object-cover" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
