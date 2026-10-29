import { Suspense } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdminPage } from "@/lib/auth/require-admin";
import { PageSkeleton } from "./page-skeleton";

/** Defence in depth: the proxy already guards /admin, and this re-checks before rendering anything. */
async function AdminGate({ children }: { children: React.ReactNode }) {
  await requireAdminPage();
  return <>{children}</>;
}

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <AdminShell>
      <Suspense fallback={<PageSkeleton />}>
        <AdminGate>{children}</AdminGate>
      </Suspense>
    </AdminShell>
  );
}
