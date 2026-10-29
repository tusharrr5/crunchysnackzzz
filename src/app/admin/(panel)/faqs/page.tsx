import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/admin/admin-shell";
import { FaqsManager } from "@/components/admin/faqs-manager";
import { loadFaqs } from "@/lib/data/admin";
import { PageSkeleton } from "../page-skeleton";

export const metadata: Metadata = { title: "FAQs" };

async function Faqs() {
  const faqs = await loadFaqs();
  return <FaqsManager initial={faqs.map((f) => ({ id: f.id, question: f.question, answer: f.answer, isPublished: f.is_published }))} />;
}

export default function FaqsPage() {
  return (
    <>
      <PageHeader title="FAQs" description="Shown on the home page and the FAQ page (with FAQ structured data for Google)." />
      <Suspense fallback={<PageSkeleton />}>
        <Faqs />
      </Suspense>
    </>
  );
}
