import type { Metadata } from "next";
import { AdminAuthProvider } from "@/features/admin/admin-context";

export const metadata: Metadata = {
  title: "Admin CMS — Government Jobs Portal",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <AdminAuthProvider>{children}</AdminAuthProvider>;
}
