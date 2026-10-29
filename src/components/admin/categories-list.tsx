"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { deleteCategory, reorderCategories } from "@/app/admin/_actions/content";
import { ConfirmDialog } from "./confirm-dialog";
import { DragHandle, SortableList } from "./sortable-list";
import { useToast } from "./toast";
import { Badge } from "./ui";

export interface CategoryRowData {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  imageAlt: string | null;
  productCount: number;
  hasMeta: boolean;
}

export function CategoriesList({ initial }: { initial: CategoryRowData[] }) {
  const [items, setItems] = useState(initial);
  const [toDelete, setToDelete] = useState<CategoryRowData | null>(null);
  const [pending, startTransition] = useTransition();
  const toast = useToast();

  const reorder = (next: CategoryRowData[]) => {
    const previous = items;
    setItems(next);
    startTransition(async () => {
      const res = await reorderCategories(next.map((c) => c.id));
      if (!res.ok) {
        setItems(previous);
        toast(res.error, "error");
      } else toast("Order saved.");
    });
  };

  const confirmDelete = () =>
    startTransition(async () => {
      if (!toDelete) return;
      const res = await deleteCategory(toDelete.id);
      if (!res.ok) return toast(res.error, "error");
      setItems((list) => list.filter((c) => c.id !== toDelete.id));
      setToDelete(null);
      toast(res.message ?? "Deleted.");
    });

  if (!items.length)
    return (
      <div className="rounded-2xl border-2 border-dashed border-ink/20 bg-white p-10 text-center">
        <p className="font-display text-2xl font-bold">No categories yet</p>
        <Link href="/admin/categories/new" className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-ink px-4 font-bold text-cream">
          Add a category
        </Link>
      </div>
    );

  return (
    <>
      <SortableList
        items={items}
        onReorder={reorder}
        renderItem={(c, handle) => (
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-ink/10 bg-white p-3 sm:flex-nowrap">
            <DragHandle handle={handle} label={c.name} />
            <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-peach">
              {c.imageUrl && <Image src={c.imageUrl} alt={c.imageAlt ?? c.name} fill sizes="56px" className="object-cover" />}
            </div>
            <div className="min-w-0 flex-1">
              <Link href={`/admin/categories/${c.id}`} className="font-bold hover:underline">
                {c.name}
              </Link>
              <p className="text-xs text-muted">
                /category/{c.slug} · {c.productCount} product{c.productCount === 1 ? "" : "s"}
              </p>
              {!c.hasMeta && (
                <div className="mt-1">
                  <Badge tone="bad">Missing meta description</Badge>
                </div>
              )}
            </div>
            <div className="flex w-full gap-1 sm:w-auto">
              <Link href={`/admin/categories/${c.id}`} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-ink/5 px-3 text-sm font-bold sm:flex-none">
                Edit
              </Link>
              <button
                type="button"
                onClick={() => setToDelete(c)}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl px-3 text-sm font-bold text-danger hover:bg-danger/5 sm:flex-none"
              >
                Delete
              </button>
            </div>
          </div>
        )}
      />
      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete ${toDelete?.name ?? "category"}?`}
        body={
          toDelete?.productCount
            ? `It still has ${toDelete.productCount} product(s). Move them to another category first.`
            : "The category page will be removed from the website."
        }
        loading={pending}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
