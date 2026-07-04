import type { Metadata } from "next";
import AdminLayout from "@/components/admin/AdminLayout";
import AdminStatsContent from "@/components/admin/AdminStatsContent";

export const metadata: Metadata = { title: "Analytics — Super Admin ChopChop" };

export default function AdminStatsPage() {
  return <AdminLayout><AdminStatsContent /></AdminLayout>;
}
