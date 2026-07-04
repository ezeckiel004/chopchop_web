import type { Metadata } from "next";
import AdminLayout from "@/components/admin/AdminLayout";
import ModerationContent from "@/components/admin/ModerationContent";

export const metadata: Metadata = { title: "Modération — Super Admin ChopChop" };

export default function AdminModerationPage() {
  return <AdminLayout><ModerationContent /></AdminLayout>;
}
