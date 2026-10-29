import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { PHOTO_CREDITS } from "@/content/photo-credits";
import { getCatalog } from "@/lib/data/public";

export const metadata: Metadata = {
  title: { absolute: "Photo credits | Crunchy Snackzzz" },
  description: "Credits and licences for the food photos used on the Crunchy Snackzzz website.",
  alternates: { canonical: "/credits" },
  robots: { index: false, follow: true },
};

export default async function CreditsPage() {
  const { products, categories } = await getCatalog();
  const label = (slug: string) => {
    if (slug.startsWith("category-")) {
      const c = categories.find((x) => x.slug === slug.slice(9));
      return `${c?.name ?? slug.slice(9)} (category)`;
    }
    return products.find((p) => p.slug === slug)?.name ?? slug;
  };

  return (
    <section className="container-page max-w-4xl py-10 sm:py-14">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Photo credits", path: "/credits" },
        ]}
      />
      <h1 className="mt-4 text-[2.8rem] leading-[0.95] uppercase sm:text-6xl">Photo credits</h1>
      <p className="mt-4 text-lg text-muted">
        Some product photos on this website are representative images shared by photographers on Wikimedia Commons under
        Creative Commons licences. We are grateful to them. Photos are resized for the web; no other changes were made.
      </p>
      {PHOTO_CREDITS.length === 0 ? (
        <p className="mt-8 rounded-3xl bg-white p-6 sticker">All photos on this site are our own.</p>
      ) : (
        <ul className="mt-8 grid gap-3">
          {PHOTO_CREDITS.map((c) => (
            <li key={c.slug} className="rounded-2xl bg-white p-4 sticker-sm">
              <p className="font-bold">{label(c.slug)}</p>
              <p className="mt-1 text-sm text-muted">
                “
                <a href={c.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                  {c.title}
                </a>
                ” by {c.author},{" "}
                {c.licenseUrl ? (
                  <>
                    licensed under{" "}
                    <a href={c.licenseUrl} target="_blank" rel="noopener noreferrer license" className="underline underline-offset-4">
                      {c.license}
                    </a>
                  </>
                ) : (
                  "in the public domain"
                )}
                .
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
