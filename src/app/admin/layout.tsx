import type { Metadata } from "next";
import { ToastProvider } from "@/components/admin/toast";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Crunchy Snackzzz Admin" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <ToastProvider>
      <div className="flex min-h-dvh flex-col bg-[#f7f3ef]">{children}</div>
    </ToastProvider>
  );
}
