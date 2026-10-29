"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { deleteProduct, duplicateProduct, reorderProducts, setProductFlag } from "@/app/admin/_actions/products";
import { formatPrice } from "@/lib/format";
import { ConfirmDialog } from "./confirm-dialog";
import { DragHandle, SortableList } from "./sortable-list";
import { useToast } from "./toast";
import { Badge, inputClass } from "./ui";

export interface ProductRowData {
  id: string;
  name: string;
  slug: string;
  category: string;
  image: { url: string; alt: string } | null;
  prices: (number | null)[];
  isPublished: boolean;
  isFeatured: boolean;
  inStock: boolean;
}

type Flag = "is_published" | "is_featured" | "in_stock";
const FLAG_KEY: Record<Flag, keyof ProductRowData> = { is_published: "isPublished", is_featured: "isFeatured", in_stock: "inStock" };

function FlagChip({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onClick}
      className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border-2 px-3 text-xs font-bold transition-colors ${
        on ? "border-ink bg-teal-soft text-ink" : "border-ink/15 bg-white text-muted"
      }`}
    >
      <span aria-hidden className={`size-2 rounded-full ${on ? "bg-teal-ink" : "bg-ink/25"}`} />
      {label}
    </button>
  );
}

export function ProductsTable({ initial }: { initial: ProductRowData[] }) {
  const [items, setItems] = useState(initial);
  const [query, setQuery] = useState("");
  const [toDelete, setToDelete] = useState<ProductRowData | null>(null);
  const [pending, startTransition] = useTransition();
  const toast = useToast();
  const router = useRouter();
  const searching = query.trim().length > 0;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? items.filter((p) => `${p.name} ${p.category} ${p.slug}`.toLowerCase().includes(q)) : items;
  }, [items, query]);

  const reorder = (next: ProductRowData[]) => {
    const previous = items;
    setItems(next);
    startTransition(async () => {
      const res = await reorderProducts(next.map((p) => p.id));
      if (!res.ok) {
        setItems(previous);
        toast(res.error, "error");
      } else toast("Order saved — the live site uses the new order.");
    });
  };

  const toggle = (product: ProductRowData, field: Flag) => {
    const key = FLAG_KEY[field];
    const value = !product[key];
    setItems((list) => list.map((p) => (p.id === product.id ? { ...p, [key]: value } : p)));
    startTransition(async () => {
      const res = await setProductFlag({ id: product.id, field, value });
      if (!res.ok) {
        setItems((list) => list.map((p) => (p.id === product.id ? { ...p, [key]: !value } : p)));
        toast(res.error, "error");
      }
    });
  };

  const duplicate = (product: ProductRowData) =>
    startTransition(async () => {
      const res = await duplicateProduct(product.id);
      if (!res.ok) return toast(res.error, "error");
      toast(res.message ?? "Duplicated.");
      router.push(`/admin/products/${res.data!.id}`);
    });

  const confirmDelete = () =>
    startTransition(async () => {
      if (!toDelete) return;
      const res = await deleteProduct(toDelete.id);
      if (!res.ok) return toast(res.error, "error");
      setItems((list) => list.filter((p) => p.id !== toDelete.id));
      setToDelete(null);
      toast(res.message ?? "Deleted.");
    });

  const priceLabel = (prices: (number | null)[]) => {
    const known = prices.filter((p): p is number => p !== null);
    if (!prices.length) return <Badge tone="bad">No pack sizes</Badge>;
    if (known.length < prices.length) return <Badge tone="bad">Price missing</Badge>;
    const min = Math.min(...known);
    const max = Math.max(...known);
    return <span className="text-sm font-semibold">{min === max ? formatPrice(min) : `${formatPrice(min)} – ${formatPrice(max)}`}</span>;
  };

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="w-full sm:max-w-sm">
          <span className="sr-only">Search products</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products…"
            className={`${inputClass} min-h-11`}
          />
        </label>
        <p className="text-sm text-muted">
          {searching ? `${filtered.length} match${filtered.length === 1 ? "" : "es"}` : "Drag ⠿ or use ▲▼ to reorder"}
          {pending && " · saving…"}
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-ink/20 bg-white p-10 text-center">
          <p className="font-display text-2xl font-bold">{searching ? "No products match" : "No products yet"}</p>
          {!searching && (
            <Link href="/admin/products/new" className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-ink px-4 font-bold text-cream">
              Add your first product
            </Link>
          )}
        </div>
      ) : (
        <SortableList
          items={filtered}
          onReorder={(next) => (searching ? undefined : reorder(next))}
          renderItem={(p, handle) => (
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-ink/10 bg-white p-3 sm:flex-nowrap">
              {!searching && <DragHandle handle={handle} label={p.name} />}
              <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-peach">
                {p.image && <Image src={p.image.url} alt={p.image.alt} fill sizes="56px" className="object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/admin/products/${p.id}`} className="font-bold hover:underline">
                  {p.name}
                </Link>
                <p className="truncate text-xs text-muted">
                  {p.category} · /products/{p.slug}
                </p>
                <div className="mt-1">{priceLabel(p.prices)}</div>
              </div>
              <div className="flex w-full flex-wrap gap-1.5 sm:w-auto">
                <FlagChip on={p.isPublished} label="Published" onClick={() => toggle(p, "is_published")} />
                <FlagChip on={p.isFeatured} label="Featured" onClick={() => toggle(p, "is_featured")} />
                <FlagChip on={p.inStock} label="Available" onClick={() => toggle(p, "in_stock")} />
              </div>
              <div className="flex w-full gap-1 sm:w-auto">
                <Link href={`/admin/products/${p.id}`} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-ink/5 px-3 text-sm font-bold sm:flex-none">
                  Edit
                </Link>
                <button type="button" onClick={() => duplicate(p)} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl px-3 text-sm font-bold hover:bg-ink/5 sm:flex-none">
                  Duplicate
                </button>
                <button
                  type="button"
                  onClick={() => setToDelete(p)}
                  className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl px-3 text-sm font-bold text-danger hover:bg-danger/5 sm:flex-none"
                >
                  Delete
                </button>
              </div>
            </div>
          )}
        />
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete ${toDelete?.name ?? "product"}?`}
        body="This removes the product, its prices and photos from the website. This can't be undone."
        loading={pending}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
