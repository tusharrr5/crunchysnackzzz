import { SectionHeading } from "@/components/site/section-heading";
import { ButtonLink } from "@/components/ui/button";
import { ABOUT } from "@/content/catalog";

export function AboutSection() {
  return (
    <section aria-labelledby="about-title" className="py-16 sm:py-20">
      <div className="container-page grid items-center gap-10 lg:grid-cols-2">
        <div>
          <SectionHeading id="about-title" eyebrow="About the brand" title={ABOUT.heading} snack="laddu" />
          <div className="space-y-4 text-lg text-muted" data-reveal>
            {ABOUT.paragraphs.slice(0, 2).map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <ButtonLink href="/about" variant="outline" className="mt-7">
            Our story
          </ButtonLink>
        </div>
        <ul className="grid grid-cols-2 gap-4" data-reveal>
          {[
            { label: "Namkeen", note: "Spicy, tangy, crunchy", tint: "bg-mustard" },
            { label: "Mathri", note: "Flaky & made for chai", tint: "bg-teal" },
            { label: "Sweets", note: "Festive favourites", tint: "bg-pink" },
            { label: "WhatsApp", note: "Order in one tap", tint: "bg-white" },
          ].map((item, i) => (
            <li
              key={item.label}
              className={`rounded-3xl p-5 sticker ${item.tint} ${i % 2 ? "translate-y-6" : ""}`}
            >
              <p className="font-display text-2xl font-extrabold">{item.label}</p>
              <p className="mt-1 font-semibold">{item.note}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
