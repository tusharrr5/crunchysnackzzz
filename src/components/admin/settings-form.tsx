"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { saveSettings } from "@/app/admin/_actions/content";
import { DAYS } from "@/lib/format";
import { META_DESCRIPTION_MAX, META_TITLE_MAX } from "@/lib/seo-defaults";
import { settingsFormSchema, type SettingsFormValues } from "@/lib/validation/admin";
import { SerpPreview } from "./serp-preview";
import { useToast } from "./toast";
import { AdminButton, Card, Field, TextArea, TextInput, Toggle } from "./ui";

export function SettingsForm({ defaults, siteUrl }: { defaults: SettingsFormValues; siteUrl: string }) {
  const router = useRouter();
  const toast = useToast();
  const [saving, startTransition] = useTransition();
  const { register, control, handleSubmit, setError, reset, formState } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: defaults,
    mode: "onBlur",
  });
  const { errors, isDirty } = formState;
  const hours = useFieldArray({ control, name: "openingHours" });
  const [title, description, bannerText] = useWatch({ control, name: ["defaultMetaTitle", "defaultMetaDescription", "bannerText"] });

  const onSubmit = handleSubmit((values) =>
    startTransition(async () => {
      const res = await saveSettings(values);
      if (!res.ok) {
        Object.entries(res.fieldErrors ?? {}).forEach(([f, m]) => setError(f as keyof SettingsFormValues, { message: m }));
        return toast(res.error, "error");
      }
      reset(values);
      toast(res.message ?? "Saved.");
      router.refresh();
    }),
  );

  return (
    <form onSubmit={onSubmit} className="grid gap-6 pb-24" noValidate>
      <Card title="Contact & ordering" description="Name, address and phone are shown identically in the footer, contact page and Google structured data.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="WhatsApp number *" error={errors.whatsappNumber?.message} hint="With country code. Used for every “Order on WhatsApp” button.">
            {(a) => <TextInput {...a} {...register("whatsappNumber")} inputMode="tel" placeholder="+91 93038 45207" />}
          </Field>
          <Field label="Phone (as displayed) *" error={errors.phone?.message}>
            {(a) => <TextInput {...a} {...register("phone")} inputMode="tel" />}
          </Field>
          <Field label="Instagram URL" error={errors.instagramUrl?.message} className="sm:col-span-2">
            {(a) => <TextInput {...a} {...register("instagramUrl")} inputMode="url" placeholder="https://www.instagram.com/yourhandle" />}
          </Field>
          <Field
            label="Other profile links"
            error={errors.profileLinks?.message}
            hint="One per line: your Google Business Profile share link, Justdial page, Facebook page… Helps Google connect them to this website."
            className="sm:col-span-2"
          >
            {(a) => <TextArea {...a} {...register("profileLinks")} rows={3} placeholder={"https://maps.app.goo.gl/…\nhttps://www.justdial.com/Katni/…"} />}
          </Field>
          <Field label="Street / area *" error={errors.address?.message} className="sm:col-span-2">
            {(a) => <TextInput {...a} {...register("address")} />}
          </Field>
          <Field label="City *" error={errors.city?.message}>
            {(a) => <TextInput {...a} {...register("city")} />}
          </Field>
          <Field label="State *" error={errors.region?.message}>
            {(a) => <TextInput {...a} {...register("region")} />}
          </Field>
          <Field label="PIN code" error={errors.postalCode?.message}>
            {(a) => <TextInput {...a} {...register("postalCode")} inputMode="numeric" placeholder="6 digits" />}
          </Field>
          <Field label="Price range" error={errors.priceRange?.message} hint="For Google, e.g. ₹ or ₹₹">
            {(a) => <TextInput {...a} {...register("priceRange")} />}
          </Field>
          <Field
            label="Map latitude"
            error={errors.latitude?.message}
            hint="In Google Maps, right-click your shop → click the numbers to copy them."
          >
            {(a) => <TextInput {...a} {...register("latitude")} inputMode="decimal" placeholder="e.g. 23.8343" />}
          </Field>
          <Field label="Map longitude" error={errors.longitude?.message}>
            {(a) => <TextInput {...a} {...register("longitude")} inputMode="decimal" placeholder="e.g. 80.3894" />}
          </Field>
        </div>
      </Card>

      <Card title="Opening hours" description="Shown on the contact page and in Google's business information.">
        <ul className="grid gap-3">
          {hours.fields.map((field, index) => (
            <li key={field.id} className="rounded-2xl bg-cream p-3">
              <Controller
                control={control}
                name={`openingHours.${index}.days`}
                render={({ field: daysField }) => (
                  <fieldset>
                    <legend className="mb-2 text-sm font-bold">Days</legend>
                    <div className="flex flex-wrap gap-1.5">
                      {DAYS.map((d) => {
                        const on = daysField.value.includes(d.code);
                        return (
                          <button
                            key={d.code}
                            type="button"
                            aria-pressed={on}
                            onClick={() =>
                              daysField.onChange(on ? daysField.value.filter((x) => x !== d.code) : [...daysField.value, d.code])
                            }
                            className={`min-h-11 min-w-12 rounded-xl border-2 px-2 text-sm font-bold ${on ? "border-ink bg-ink text-cream" : "border-ink/15 bg-white"}`}
                          >
                            {d.short}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                )}
              />
              {errors.openingHours?.[index]?.days?.message && (
                <p className="mt-1 text-sm font-semibold text-danger">{errors.openingHours[index]?.days?.message}</p>
              )}
              <div className="mt-3 grid grid-cols-[1fr_1fr_auto] items-end gap-2">
                <Field label="Opens" error={errors.openingHours?.[index]?.opens?.message}>
                  {(a) => <TextInput {...a} type="time" {...register(`openingHours.${index}.opens`)} />}
                </Field>
                <Field label="Closes" error={errors.openingHours?.[index]?.closes?.message}>
                  {(a) => <TextInput {...a} type="time" {...register(`openingHours.${index}.closes`)} />}
                </Field>
                <button
                  type="button"
                  onClick={() => hours.remove(index)}
                  className="inline-flex size-11 items-center justify-center rounded-xl text-danger hover:bg-danger/5"
                  aria-label={`Remove opening hours row ${index + 1}`}
                >
                  ✕
                </button>
              </div>
            </li>
          ))}
        </ul>
        <AdminButton
          type="button"
          variant="secondary"
          className="mt-3"
          disabled={hours.fields.length >= 7}
          onClick={() => hours.append({ days: ["Mo", "Tu", "We", "Th", "Fr", "Sa"], opens: "09:00", closes: "21:00" })}
        >
          + Add hours
        </AdminButton>
      </Card>

      <Card title="Banner, ordering & festive mode">
        <div className="grid gap-4">
          <Field
            label="Order notice — days in advance"
            error={errors.orderLeadDays?.message}
            hint="Shown on the home page, product pages and order buttons, e.g. “Please order at least 2 days in advance”. Use 0 to hide it."
          >
            {(a) => <TextInput {...a} {...register("orderLeadDays")} inputMode="numeric" className="max-w-32" />}
          </Field>
          <Controller
            control={control}
            name="bannerEnabled"
            render={({ field }) => <Toggle label="Show announcement banner" description="Appears below the hero on the home page" checked={field.value} onChange={field.onChange} />}
          />
          <Field label="Banner text" error={errors.bannerText?.message} counter={{ value: bannerText.length, max: 200 }}>
            {(a) => <TextInput {...a} {...register("bannerText")} placeholder="e.g. Diwali orders are open! Book your sweets hampers early." />}
          </Field>
          <Controller
            control={control}
            name="festiveMode"
            render={({ field }) => (
              <Toggle label="Festive mode" description="Switches accents to maroon & gold across the site (great for Diwali)" checked={field.value} onChange={field.onChange} />
            )}
          />
        </div>
      </Card>

      <Card title="SEO & Google">
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="grid gap-4">
            <Field
              label="Google Search Console verification"
              error={errors.googleSiteVerification?.message}
              hint="Paste the HTML tag or just the code from Search Console. Moving domain? Keep the old code and add the new one after a space (up to 3)."
            >
              {(a) => <TextInput {...a} {...register("googleSiteVerification")} placeholder='<meta name="google-site-verification" content="…">' />}
            </Field>
            <Field label="Default meta title (home page)" error={errors.defaultMetaTitle?.message} counter={{ value: title.length, max: META_TITLE_MAX, warnAt: 55 }}>
              {(a) => <TextInput {...a} {...register("defaultMetaTitle")} />}
            </Field>
            <Field
              label="Default meta description"
              error={errors.defaultMetaDescription?.message}
              counter={{ value: description.length, max: META_DESCRIPTION_MAX, warnAt: 150 }}
            >
              {(a) => <TextArea {...a} {...register("defaultMetaDescription")} rows={3} />}
            </Field>
          </div>
          <SerpPreview siteUrl={siteUrl} path="/" title={title} description={description} />
        </div>
      </Card>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 bg-white/95 px-4 py-3 backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <p className="hidden text-sm text-muted sm:block">{isDirty ? "You have unsaved changes." : "Changes go live as soon as you save."}</p>
          <AdminButton type="submit" loading={saving} className="w-full sm:w-auto">
            Save settings
          </AdminButton>
        </div>
      </div>
    </form>
  );
}
