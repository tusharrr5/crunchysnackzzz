"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { deleteProductImage, reorderProductImages, updateImageAlt, uploadProductImage } from "@/app/admin/_actions/images";
import { compressImage, validateImageFile } from "@/lib/admin/compress-image";
import { defaultImageAlt } from "@/lib/seo-defaults";
import { slugify } from "@/lib/slug";
import { ConfirmDialog } from "./confirm-dialog";
import { DragHandle, SortableList } from "./sortable-list";
import { useToast } from "./toast";
import { AdminButton, Badge, Card, inputClass } from "./ui";

export interface ManagedImage {
  id: string;
  url: string;
  alt: string;
}

interface Pending {
  key: string;
  file: File;
  preview: string;
  alt: string;
  status: "ready" | "uploading" | "error";
  error?: string;
}

export function ImageManager({ productId, productName, initial }: { productId: string; productName: string; initial: ManagedImage[] }) {
  const [images, setImages] = useState(initial);
  const [pending, setPending] = useState<Pending[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [toDelete, setToDelete] = useState<ManagedImage | null>(null);
  const [busy, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const toast = useToast();

  // Release blob previews when leaving the page.
  const pendingRef = useRef(pending);
  useEffect(() => {
    pendingRef.current = pending;
  }, [pending]);
  useEffect(() => () => pendingRef.current.forEach((p) => URL.revokeObjectURL(p.preview)), []);

  const addFiles = (files: FileList | File[]) => {
    const list = Array.from(files).slice(0, 10);
    const next: Pending[] = [];
    list.forEach((file, i) => {
      const problem = validateImageFile(file);
      if (problem) return toast(problem, "error");
      next.push({
        key: `${file.name}-${file.size}-${Date.now()}-${i}`,
        file,
        preview: URL.createObjectURL(file),
        alt: defaultImageAlt(productName, images.length + pending.length + next.length),
        status: "ready",
      });
    });
    setPending((p) => [...p, ...next]);
  };

  const uploadOne = async (item: Pending) => {
    if (item.alt.trim().length < 5) {
      setPending((p) => p.map((x) => (x.key === item.key ? { ...x, status: "error", error: "Describe the photo (alt text is required)" } : x)));
      return;
    }
    setPending((p) => p.map((x) => (x.key === item.key ? { ...x, status: "uploading", error: undefined } : x)));
    try {
      const file = await compressImage(item.file, slugify(productName) || "snack");
      const form = new FormData();
      form.set("productId", productId);
      form.set("alt", item.alt.trim());
      form.set("file", file);
      const res = await uploadProductImage(form);
      if (!res.ok) throw new Error(res.error);
      setImages((list) => [...list, { id: res.data!.id, url: res.data!.url, alt: item.alt.trim() }]);
      setPending((p) => p.filter((x) => x.key !== item.key));
      URL.revokeObjectURL(item.preview);
    } catch (error) {
      setPending((p) =>
        p.map((x) => (x.key === item.key ? { ...x, status: "error", error: error instanceof Error ? error.message : "Upload failed" } : x)),
      );
    }
  };

  const uploadAll = () =>
    startTransition(async () => {
      for (const item of pending.filter((p) => p.status !== "uploading")) await uploadOne(item);
      toast("Upload finished.");
    });

  const reorder = (next: ManagedImage[]) => {
    const previous = images;
    setImages(next);
    startTransition(async () => {
      const res = await reorderProductImages(next.map((i) => i.id));
      if (!res.ok) {
        setImages(previous);
        toast(res.error, "error");
      }
    });
  };

  const saveAlt = (image: ManagedImage, alt: string) => {
    if (alt.trim() === image.alt) return;
    startTransition(async () => {
      const res = await updateImageAlt(image.id, alt);
      if (!res.ok) return toast(res.error, "error");
      setImages((list) => list.map((i) => (i.id === image.id ? { ...i, alt: alt.trim() } : i)));
      toast("Alt text saved.");
    });
  };

  const confirmDelete = () =>
    startTransition(async () => {
      if (!toDelete) return;
      const res = await deleteProductImage(toDelete.id);
      if (!res.ok) return toast(res.error, "error");
      setImages((list) => list.filter((i) => i.id !== toDelete.id));
      setToDelete(null);
      toast("Image deleted.");
    });

  return (
    <Card
      title="Images"
      description="The first image is the main photo. JPG, PNG or WebP up to 5 MB — photos are resized and converted to WebP before upload."
    >
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
        }}
        className={`flex min-h-36 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
          dragOver ? "border-ink bg-mustard-soft" : "border-ink/25 bg-cream hover:border-ink/50"
        }`}
      >
        <span className="text-3xl" aria-hidden>
          📸
        </span>
        <span className="font-bold">Drop photos here or tap to choose</span>
        <span className="text-xs text-muted">Up to 10 at a time</span>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="sr-only"
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </label>

      {pending.length > 0 && (
        <div className="mt-4 grid gap-3">
          {pending.map((item) => (
            <div key={item.key} className="flex flex-col gap-3 rounded-2xl border-2 border-ink/10 p-3 sm:flex-row sm:items-start">
              {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
              <img src={item.preview} alt="" className="size-20 shrink-0 rounded-xl object-cover" />
              <div className="flex-1">
                <label className="text-sm font-bold" htmlFor={`alt-${item.key}`}>
                  Alt text (describe the photo) *
                </label>
                <input
                  id={`alt-${item.key}`}
                  value={item.alt}
                  maxLength={160}
                  onChange={(e) => setPending((p) => p.map((x) => (x.key === item.key ? { ...x, alt: e.target.value } : x)))}
                  className={`${inputClass} mt-1 min-h-11`}
                  placeholder="e.g. Crispy pani puri flavour chivda in a bowl"
                />
                {item.error && <p className="mt-1 text-sm font-semibold text-danger">{item.error}</p>}
              </div>
              <div className="flex gap-2 sm:flex-col">
                <AdminButton type="button" onClick={() => startTransition(() => uploadOne(item))} loading={item.status === "uploading"}>
                  Upload
                </AdminButton>
                <AdminButton
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    URL.revokeObjectURL(item.preview);
                    setPending((p) => p.filter((x) => x.key !== item.key));
                  }}
                >
                  Remove
                </AdminButton>
              </div>
            </div>
          ))}
          {pending.length > 1 && (
            <AdminButton type="button" onClick={uploadAll} loading={busy}>
              Upload all ({pending.length})
            </AdminButton>
          )}
        </div>
      )}

      {images.length > 0 ? (
        <div className="mt-5">
          <SortableList
            items={images}
            onReorder={reorder}
            renderItem={(image, handle, index) => (
              <div className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-ink/10 bg-white p-3 sm:flex-nowrap">
                <DragHandle handle={handle} label={`photo ${index + 1}`} />
                <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-peach">
                  <Image src={image.url} alt={image.alt} fill sizes="64px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-center gap-2">
                    {index === 0 && <Badge tone="good">Main photo</Badge>}
                    {!image.alt.trim() && <Badge tone="bad">Alt text missing</Badge>}
                  </div>
                  <label className="sr-only" htmlFor={`alt-${image.id}`}>
                    Alt text for photo {index + 1}
                  </label>
                  <input
                    id={`alt-${image.id}`}
                    defaultValue={image.alt}
                    maxLength={160}
                    onBlur={(e) => saveAlt(image, e.target.value)}
                    className={`${inputClass} min-h-11`}
                  />
                </div>
                <AdminButton type="button" variant="ghost" className="text-danger" onClick={() => setToDelete(image)}>
                  Delete
                </AdminButton>
              </div>
            )}
          />
        </div>
      ) : (
        pending.length === 0 && <p className="mt-4 text-sm text-muted">No photos yet. Products with real photos get more clicks.</p>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this photo?"
        body="It will be removed from the product page straight away."
        loading={busy}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </Card>
  );
}
