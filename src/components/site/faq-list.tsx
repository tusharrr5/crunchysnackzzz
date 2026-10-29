import { PlusIcon } from "@/components/icons";
import type { Faq } from "@/lib/data/types";

/**
 * Accessible accordion built on native <details>: works without JavaScript and
 * keeps every answer in the HTML for search engines.
 */
export function FaqList({ faqs, headingLevel: Heading = "h3" }: { faqs: Faq[]; headingLevel?: "h2" | "h3" }) {
  return (
    <div className="grid gap-3">
      {faqs.map((faq, i) => (
        <details key={faq.id} className="group rounded-2xl bg-white sticker-sm open:shadow-[var(--shadow-sticker)]" open={i === 0}>
          <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-4 px-5 py-4">
            <Heading className="font-sans text-base font-bold sm:text-lg">{faq.question}</Heading>
            <span className="faq-chevron inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-mustard transition-transform duration-300">
              <PlusIcon size={18} />
            </span>
          </summary>
          <div className="px-5 pb-5 text-muted">
            {faq.answer.split("\n").map((line, j) => (
              <p key={j} className={j ? "mt-2" : ""}>
                {line}
              </p>
            ))}
          </div>
        </details>
      ))}
    </div>
  );
}
