"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { saveProduct } from "@/app/admin/_actions/products";
import {
  defaultProductDescription,
  defaultProductTitle,
  META_DESCRIPTION_MAX,
  META_TITLE_MAX,
} from "@/lib/seo-defaults";
import { slugify } from "@/lib/slug";
import { productFormSchema, type ProductFormValues } from "@/lib/validation/admin";
import { SerpPreview } from "./serp-preview";
import { useToast } from "./toast";
import { AdminButton, Card, Field, Select, TextArea, TextInput, Toggle } from "./ui";

interface Props {
  productId: string | null;
  defaults: ProductFormValues;
  categories: { id: string; name: string; slug: string }[];
  siteUrl: string;
}

export function ProductForm({ productId, defaults, categories, siteUrl }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [saving, startTransition] = useTransition();
  const [slugTouched, setSlugTouched] = useState(Boolean(productId));

  const form = useForm<ProductFormValues>({ resolver: zodResolver(productFormSchema), defaultValues: defaults, mode: "onBlur" });
  const { register, control, handleSubmit, setValue, setError, formState } = form;
  const { errors, isDirty } = formState;
  const variants = useFieldArray({ control, name: "variants" });

  const [name, slug, tagline, categoryId, metaTitle, metaDescription] = useWatch({
    control,
    name: ["name", "slug", "tagline", "categoryId", "metaTitle", "metaDescription"],
  });
  const category = categories.find((c) => c.id === categoryId);

  const suggestedTitle = defaultProductTitle(name || "Product");
  const suggestedDescription = defaultProductDescription({
    name: name || "Product",
    tagline,
    categorySlug: category?.slug,
    categoryName: category?.name,
  });

  const onSubmit = handleSubmit((values) =>
    startTransition(async () => {
      const res = await saveProduct(productId, values);
      if (!res.ok) {
        Object.entries(res.fieldErrors ?? {}).forEach(([field, message]) =>
          setError(field as keyof ProductFormValues, { message }),
        );
        toast(res.error, "error");
        return;
      }
      toast(res.message ?? "Saved.");
      if (!productId) router.push(`/admin/products/${res.data!.id}`);
      else {
        form.reset(values);
        router.refresh();
      }
    }),
  );

  return (
    <form onSubmit={onSubmit} className="grid gap-6 pb-24" noValidate>
      <Card title="Basics">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Product name *" error={errors.name?.message}>
            {(a) => (
              <TextInput
                {...a}
                {...register("name", {
                  onChange: (e) => {
                    if (!slugTouched) setValue("slug", slugify(e.target.value), { shouldDirty: true });
                  },
                })}
                placeholder="e.g. Pani Puri Flavour Chivda"
              />
            )}
          </Field>
          <Field label="Category *" error={errors.categoryId?.message}>
            {(a) => (
              <Select {...a} {...register("categoryId")}>
                <option value="">Choose a category…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field
            label="URL slug *"
            error={errors.slug?.message}
            hint={`${siteUrl.replace(/^https?:\/\//, "")}/products/${slug || "…"}${productId ? " — changing it redirects the old URL automatically" : ""}`}
            className="sm:col-span-2"
          >
            {(a) => (
              <TextInput
                {...a}
                {...register("slug", {
                  onChange: (e) => {
                    setSlugTouched(true);
                    setValue("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/-{2,}/g, "-"));
                  },
                })}
                inputMode="url"
                autoCapitalize="none"
              />
            )}
          </Field>
          <Field label="Tagline" error={errors.tagline?.message} counter={{ value: tagline.length, max: 140 }} className="sm:col-span-2">
            {(a) => <TextInput {...a} {...register("tagline")} placeholder="e.g. Pani puri's tang in every crunch" />}
          </Field>
          <Field
            label="Description"
            error={errors.description?.message}
            hint="80–120 words. Mention the product name and Katni naturally."
            className="sm:col-span-2"
          >
            {(a) => <TextArea {...a} {...register("description")} rows={7} />}
          </Field>
          <Field label="Tags" error={errors.tags?.message} hint="Comma separated, e.g. festive, tea-time, spicy" className="sm:col-span-2">
            {(a) => <TextInput {...a} {...register("tags")} />}
          </Field>
        </div>
      </Card>

      <Card title="Prices & pack sizes" description="Leave a price empty to show “Ask for price” on the website.">
        <ul className="grid gap-3">
          {variants.fields.map((field, index) => (
            <li key={field.id} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2 rounded-2xl bg-cream p-3">
              <input type="hidden" {...register(`variants.${index}.id`)} />
              <Field label="Pack size" error={errors.variants?.[index]?.weightLabel?.message}>
                {(a) => <TextInput {...a} {...register(`variants.${index}.weightLabel`)} placeholder="500g" />}
              </Field>
              <Field label="Price (₹)" error={errors.variants?.[index]?.price?.message}>
                {(a) => <TextInput {...a} {...register(`variants.${index}.price`)} inputMode="numeric" placeholder="e.g. 120" />}
              </Field>
              <div className="flex">
                <button
                  type="button"
                  onClick={() => index > 0 && variants.move(index, index - 1)}
                  disabled={index === 0}
                  className="inline-flex size-11 items-center justify-center rounded-xl text-muted hover:bg-ink/5 disabled:opacity-30"
                  aria-label={`Move pack size ${index + 1} up`}
                >
                  ▲
                </button>
                <button
                  type="button"
                  onClick={() => variants.remove(index)}
                  className="inline-flex size-11 items-center justify-center rounded-xl text-danger hover:bg-danger/5"
                  aria-label={`Remove pack size ${index + 1}`}
                >
                  ✕
                </button>
              </div>
            </li>
          ))}
        </ul>
        {errors.variants?.message && <p className="mt-2 text-sm font-semibold text-danger">{errors.variants.message}</p>}
        <AdminButton
          type="button"
          variant="secondary"
          className="mt-3"
          onClick={() => variants.append({ id: "", weightLabel: "", price: "" })}
          disabled={variants.fields.length >= 12}
        >
          + Add pack size
        </AdminButton>
      </Card>

      <Card title="Details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Ingredients" error={errors.ingredients?.message} className="sm:col-span-2">
            {(a) => <TextArea {...a} {...register("ingredients")} rows={3} placeholder="[INGREDIENTS] — list as on the pack" />}
          </Field>
          <Field label="Shelf life" error={errors.shelfLife?.message}>
            {(a) => <TextInput {...a} {...register("shelfLife")} placeholder="[SHELF LIFE] e.g. Best within 30 days" />}
          </Field>
          <Field label="Storage tips" error={errors.storageTips?.message}>
            {(a) => <TextInput {...a} {...register("storageTips")} placeholder="Store in an airtight container…" />}
          </Field>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Controller control={control} name="isPublished" render={({ field }) => <Toggle label="Published" description="Visible on the website" checked={field.value} onChange={field.onChange} />} />
          <Controller control={control} name="inStock" render={({ field }) => <Toggle label="Available to order" description="Turn off when you're not taking orders for it (shows “Unavailable”)" checked={field.value} onChange={field.onChange} />} />
          <Controller control={control} name="isFeatured" render={({ field }) => <Toggle label="Featured" description="Show in the home page carousel" checked={field.value} onChange={field.onChange} />} />
          <Controller control={control} name="isVeg" render={({ field }) => <Toggle label="Vegetarian" description="Shows the green veg mark" checked={field.value} onChange={field.onChange} />} />
        </div>
      </Card>

      <Card title="SEO" description="Leave empty to use the suggested text automatically.">
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="grid gap-4">
            <Field
              label="Meta title"
              error={errors.metaTitle?.message}
              counter={{ value: (metaTitle || suggestedTitle).length, max: META_TITLE_MAX, warnAt: 55 }}
              hint={metaTitle ? undefined : `Suggested: ${suggestedTitle}`}
            >
              {(a) => <TextInput {...a} {...register("metaTitle")} placeholder={suggestedTitle} />}
            </Field>
            <Field
              label="Meta description"
              error={errors.metaDescription?.message}
              counter={{ value: (metaDescription || suggestedDescription).length, max: META_DESCRIPTION_MAX, warnAt: 150 }}
            >
              {(a) => <TextArea {...a} {...register("metaDescription")} rows={4} placeholder={suggestedDescription} />}
            </Field>
            <AdminButton
              type="button"
              variant="secondary"
              onClick={() => {
                setValue("metaTitle", suggestedTitle, { shouldDirty: true });
                setValue("metaDescription", suggestedDescription, { shouldDirty: true });
              }}
            >
              ✨ Auto-fill suggestions
            </AdminButton>
          </div>
          <SerpPreview
            siteUrl={siteUrl}
            path={`/products/${slug || "new-product"}`}
            title={metaTitle || suggestedTitle}
            description={metaDescription || suggestedDescription}
          />
        </div>
      </Card>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 bg-white/95 px-4 py-3 backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <p className="hidden text-sm text-muted sm:block">{isDirty ? "You have unsaved changes." : "All changes saved."}</p>
          <div className="flex w-full gap-2 sm:w-auto">
            {productId && (
              <Link
                href={`/products/${defaults.slug}`}
                target="_blank"
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border-2 border-ink/15 px-4 text-sm font-bold sm:flex-none"
              >
                View on site
              </Link>
            )}
            <AdminButton type="submit" loading={saving} className="flex-1 sm:flex-none">
              {productId ? "Save changes" : "Create product"}
            </AdminButton>
          </div>
        </div>
      </div>
    </form>
  );
}
