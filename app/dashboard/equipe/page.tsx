import type { Metadata } from "next";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import EquipeContent from "@/components/dashboard/EquipeContent";
export const metadata: Metadata = { title: "Équipe — Dashboard ChopChop" };
export default function EquipePage() {
  return <DashboardLayout><EquipeContent /></DashboardLayout>;
}
