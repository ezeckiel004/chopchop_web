import type { Metadata } from "next";
import AdminLayout from "@/components/admin/AdminLayout";
import AdminEquipeContent from "@/components/admin/AdminEquipeContent";

export const metadata: Metadata = { title: "Équipe Interne — Super Admin ChopChop" };

export default function AdminEquipePage() {
  return <AdminLayout><AdminEquipeContent /></AdminLayout>;
}
