import type { Metadata } from "next";
import AdminLayout from "@/components/admin/AdminLayout";
import AbonnementsContent from "@/components/admin/AbonnementsContent";

export const metadata: Metadata = { title: "Abonnements — Super Admin ChopChop" };

export default function AdminAbonnementsPage() {
  return <AdminLayout><AbonnementsContent /></AdminLayout>;
}
