"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { saveCategory } from "@/app/admin/_actions/content";
import { uploadCategoryImage } from "@/app/admin/_actions/images";
import { compressImage, validateImageFile } from "@/lib/admin/compress-image";
import { defaultCategoryDescription, defaultCategoryTitle, META_DESCRIPTION_MAX, META_TITLE_MAX } from "@/lib/seo-defaults";
import { slugify } from "@/lib/slug";
import { categoryFormSchema, type CategoryFormValues } from "@/lib/validation/admin";
import { SerpPreview } from "./serp-preview";
import { useToast } from "./toast";
import { AdminButton, Card, Field, TextArea, TextInput } from "./ui";

interface Props {
  categoryId: string | null;
  defaults: CategoryFormValues;
  imageUrl: string | null;
  siteUrl: string;
}

export function CategoryForm({ categoryId, defaults, imageUrl, siteUrl }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [saving, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [image, setImage] = useState(imageUrl);
  const [slugTouched, setSlugTouched] = useState(Boolean(categoryId));
  const { register, control, handleSubmit, setValue, setError, getValues, reset, formState } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: defaults,
    mode: "onBlur",
  });
  const { errors } = formState;
  const [name, slug, intro, metaTitle, metaDescription, imageAlt] = useWatch({
    control,
    name: ["name", "slug", "intro", "metaTitle", "metaDescription", "imageAlt"],
  });
  const suggestedTitle = defaultCategoryTitle(name || "Category");
  const suggestedDescription = defaultCategoryDescription(name || "Category", intro);

  const onSubmit = handleSubmit((values) =>
    startTransition(async () => {
      const res = await saveCategory(categoryId, values);
      if (!res.ok) {
        Object.entries(res.fieldErrors ?? {}).forEach(([f, m]) => setError(f as keyof CategoryFormValues, { message: m }));
        return toast(res.error, "error");
      }
      toast(res.message ?? "Saved.");
      if (!categoryId) router.push(`/admin/categories/${res.data!.id}`);
      else {
        reset(values);
        router.refresh();
      }
    }),
  );

  const onImage = async (file: File | undefined) => {
    if (!file || !categoryId) return;
    const problem = validateImageFile(file);
    if (problem) return toast(problem, "error");
    const alt = getValues("imageAlt").trim();
    if (alt.length < 5) {
      setError("imageAlt", { message: "Add alt text (at least 5 characters) before uploading" });
      return toast("Add alt text describing the image first.", "error");
    }
    setUploading(true);
    try {
      const compressed = await compressImage(file, slugify(name) || "category");
      const form = new FormData();
      form.set("categoryId", categoryId);
      form.set("alt", alt);
      form.set("file", compressed);
      const res = await uploadCategoryImage(form);
      if (!res.ok) throw new Error(res.error);
      setImage(res.data!.url);
      toast("Category image updated.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Upload failed", "error");
    } finally {
      setUploading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="grid gap-6" noValidate>
      <Card title="Category">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name *" error={errors.name?.message}>
            {(a) => (
              <TextInput
                {...a}
                {...register("name", { onChange: (e) => !slugTouched && setValue("slug", slugify(e.target.value), { shouldDirty: true }) })}
              />
            )}
          </Field>
          <Field
            label="URL slug *"
            error={errors.slug?.message}
            hint={`${siteUrl.replace(/^https?:\/\//, "")}/category/${slug || "…"}${categoryId ? " — old URLs redirect automatically" : ""}`}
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
                autoCapitalize="none"
              />
            )}
          </Field>
          <Field
            label="Intro text"
            error={errors.intro?.message}
            hint="Shown at the top of the category page. Write something unique (e.g. “namkeen in Katni”)."
            counter={{ value: intro.length, max: 2000 }}
            className="sm:col-span-2"
          >
            {(a) => <TextArea {...a} {...register("intro")} rows={5} />}
          </Field>
        </div>
      </Card>

      <Card title="Image" description={categoryId ? "Shown on the home page category cards." : "Save the category first, then add an image."}>
        <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-peach">
            {image && <Image src={image} alt={getValues("imageAlt") || name} fill sizes="160px" className="object-cover" />}
          </div>
          <div className="grid content-start gap-3">
            <Field label="Image alt text" error={errors.imageAlt?.message} counter={{ value: imageAlt.length, max: 160 }}>
              {(a) => <TextInput {...a} {...register("imageAlt")} placeholder="e.g. Assorted crunchy namkeen snacks in bowls" />}
            </Field>
            <label
              className={`inline-flex min-h-11 w-fit cursor-pointer items-center rounded-xl border-2 border-ink/15 px-4 text-sm font-bold hover:border-ink/40 ${
                !categoryId || uploading ? "pointer-events-none opacity-50" : ""
              }`}
            >
              {uploading ? "Uploading…" : image ? "Replace image" : "Upload image"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={!categoryId || uploading}
                onChange={(e) => {
                  onImage(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
        </div>
      </Card>

      <Card title="SEO" description="Leave empty to use the suggested text automatically.">
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="grid gap-4">
            <Field label="Meta title" error={errors.metaTitle?.message} counter={{ value: (metaTitle || suggestedTitle).length, max: META_TITLE_MAX, warnAt: 55 }}>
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
          <SerpPreview siteUrl={siteUrl} path={`/category/${slug || "new"}`} title={metaTitle || suggestedTitle} description={metaDescription || suggestedDescription} />
        </div>
      </Card>

      <div className="flex justify-end">
        <AdminButton type="submit" loading={saving} className="min-w-40">
          {categoryId ? "Save category" : "Create category"}
        </AdminButton>
      </div>
    </form>
  );
}
