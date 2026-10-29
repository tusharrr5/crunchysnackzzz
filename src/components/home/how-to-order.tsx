import { WhatsAppIcon } from "@/components/icons";
import { SectionHeading } from "@/components/site/section-heading";
import { buttonClasses } from "@/components/ui/button";
import { leadDaysLabel } from "@/lib/format";
import { GENERAL_ORDER_MESSAGE, whatsappLink } from "@/lib/whatsapp";

function steps(leadDays: number) {
  return [
    {
      title: "Pick your snacks",
      body: "Browse namkeen, mathri and sweets, then choose your pack size and quantity.",
      tint: "bg-mustard",
    },
    {
      title: "Message us on WhatsApp",
      body:
        leadDays > 0
          ? `Tap “Order on WhatsApp” at least ${leadDaysLabel(leadDays)} before you need it — your order is pre-filled, just add the date and send.`
          : "Tap “Order on WhatsApp”. Your order is pre-filled — add the date you need it and hit send.",
      tint: "bg-teal",
    },
    {
      title: "Made fresh, then pickup or delivery",
      body: "We make your order fresh in our kitchen. Collect it from Sant Nagar, Sidh Baba Colony, or ask about delivery.",
      tint: "bg-pink",
    },
  ];
}

export function HowToOrder({ whatsappNumber, orderLeadDays }: { whatsappNumber: string; orderLeadDays: number }) {
  const STEPS = steps(orderLeadDays);
  return (
    <section id="how-to-order" aria-labelledby="how-title" className="mx-3 scroll-mt-24 rounded-[32px] sm:mx-4 sm:rounded-[44px] bg-peach py-16 sm:py-20">
      <div className="container-page">
        <SectionHeading
          id="how-title"
          eyebrow="Easy as 1-2-3"
          title="How to order"
          intro="No apps, no sign-ups. Placing your order takes less than a minute — we take care of the rest."
          snack="nacho"
          align="center"
        />
        <ol className="grid gap-5 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="relative rounded-3xl bg-white p-6 sticker" data-reveal>
              <span
                className={`inline-flex size-14 items-center justify-center rounded-full font-display text-3xl font-extrabold ${step.tint} sticker-sm`}
                aria-hidden
              >
                {i + 1}
              </span>
              <h3 className="mt-4 text-2xl font-extrabold">
                <span className="sr-only">Step {i + 1}: </span>
                {step.title}
              </h3>
              <p className="mt-2 text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10 text-center">
          <a
            href={whatsappLink(whatsappNumber, GENERAL_ORDER_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClasses("whatsapp", "lg")}
          >
            <WhatsAppIcon size={22} /> Start your order
          </a>
        </div>
      </div>
    </section>
  );
}
