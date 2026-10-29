"use client";

import { useState, useTransition } from "react";
import { deleteFaq, reorderFaqs, saveFaq } from "@/app/admin/_actions/content";
import { faqFormSchema } from "@/lib/validation/admin";
import { ConfirmDialog } from "./confirm-dialog";
import { DragHandle, SortableList } from "./sortable-list";
import { useToast } from "./toast";
import { AdminButton, Badge, Card, Field, TextArea, TextInput, Toggle } from "./ui";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  isPublished: boolean;
}

function FaqEditor({
  initial,
  onSave,
  onCancel,
  saving,
}: {
  initial: Omit<FaqItem, "id">;
  onSave: (values: Omit<FaqItem, "id">) => void;
  onCancel?: () => void;
  saving: boolean;
}) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const submit = () => {
    const parsed = faqFormSchema.safeParse(values);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      parsed.error.issues.forEach((i) => (next[String(i.path[0])] ??= i.message));
      return setErrors(next);
    }
    setErrors({});
    onSave(parsed.data);
  };
  return (
    <div className="grid gap-3">
      <Field label="Question" error={errors.question} counter={{ value: values.question.length, max: 300 }}>
        {(a) => <TextInput {...a} value={values.question} onChange={(e) => setValues({ ...values, question: e.target.value })} />}
      </Field>
      <Field label="Answer" error={errors.answer} counter={{ value: values.answer.length, max: 3000 }}>
        {(a) => <TextArea {...a} rows={4} value={values.answer} onChange={(e) => setValues({ ...values, answer: e.target.value })} />}
      </Field>
      <Toggle label="Published" description="Show on the website" checked={values.isPublished} onChange={(v) => setValues({ ...values, isPublished: v })} />
      <div className="flex justify-end gap-2">
        {onCancel && (
          <AdminButton type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </AdminButton>
        )}
        <AdminButton type="button" onClick={submit} loading={saving}>
          Save FAQ
        </AdminButton>
      </div>
    </div>
  );
}

export function FaqsManager({ initial }: { initial: FaqItem[] }) {
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [toDelete, setToDelete] = useState<FaqItem | null>(null);
  const [saving, startTransition] = useTransition();
  const toast = useToast();

  const save = (id: string | null, values: Omit<FaqItem, "id">) =>
    startTransition(async () => {
      const res = await saveFaq(id, values);
      if (!res.ok) return toast(res.error, "error");
      if (id) setItems((list) => list.map((f) => (f.id === id ? { ...f, ...values } : f)));
      else setItems((list) => [...list, { id: res.data!.id, ...values }]);
      setEditing(null);
      setAdding(false);
      toast(res.message ?? "Saved.");
    });

  const reorder = (next: FaqItem[]) => {
    const previous = items;
    setItems(next);
    startTransition(async () => {
      const res = await reorderFaqs(next.map((f) => f.id));
      if (!res.ok) {
        setItems(previous);
        toast(res.error, "error");
      }
    });
  };

  const confirmDelete = () =>
    startTransition(async () => {
      if (!toDelete) return;
      const res = await deleteFaq(toDelete.id);
      if (!res.ok) return toast(res.error, "error");
      setItems((list) => list.filter((f) => f.id !== toDelete.id));
      setToDelete(null);
      toast("FAQ deleted.");
    });

  return (
    <div className="grid gap-6">
      {items.length === 0 && !adding && (
        <div className="rounded-2xl border-2 border-dashed border-ink/20 bg-white p-10 text-center">
          <p className="font-display text-2xl font-bold">No FAQs yet</p>
          <p className="mt-1 text-muted">Answer common questions about ordering, delivery and shelf life.</p>
        </div>
      )}
      <SortableList
        items={items}
        onReorder={reorder}
        renderItem={(faq, handle) => (
          <div className="rounded-2xl border-2 border-ink/10 bg-white p-3">
            {editing === faq.id ? (
              <FaqEditor initial={faq} saving={saving} onSave={(v) => save(faq.id, v)} onCancel={() => setEditing(null)} />
            ) : (
              <div className="flex flex-wrap items-start gap-3 sm:flex-nowrap">
                <DragHandle handle={handle} label={faq.question} />
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{faq.question}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-muted">{faq.answer}</p>
                  {!faq.isPublished && (
                    <div className="mt-1">
                      <Badge tone="warn">Hidden</Badge>
                    </div>
                  )}
                </div>
                <div className="flex w-full gap-1 sm:w-auto">
                  <AdminButton type="button" variant="secondary" className="flex-1 sm:flex-none" onClick={() => setEditing(faq.id)}>
                    Edit
                  </AdminButton>
                  <AdminButton type="button" variant="ghost" className="flex-1 text-danger sm:flex-none" onClick={() => setToDelete(faq)}>
                    Delete
                  </AdminButton>
                </div>
              </div>
            )}
          </div>
        )}
      />
      {adding ? (
        <Card title="New FAQ">
          <FaqEditor initial={{ question: "", answer: "", isPublished: true }} saving={saving} onSave={(v) => save(null, v)} onCancel={() => setAdding(false)} />
        </Card>
      ) : (
        <AdminButton type="button" onClick={() => setAdding(true)} className="w-fit">
          + Add FAQ
        </AdminButton>
      )}
      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this FAQ?"
        body={toDelete?.question}
        loading={saving}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
