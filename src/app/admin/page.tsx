import type { Metadata } from "next";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Studio | HEXAGON",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminPortalShell />;
}
