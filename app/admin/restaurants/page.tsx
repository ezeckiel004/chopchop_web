import type { Metadata } from "next";
import AdminLayout from "@/components/admin/AdminLayout";
import RestaurantsContent from "@/components/admin/RestaurantsContent";

export const metadata: Metadata = { title: "Gestion Restaurants — Super Admin ChopChop" };

export default function AdminRestaurantsPage() {
  return <AdminLayout><RestaurantsContent /></AdminLayout>;
}
