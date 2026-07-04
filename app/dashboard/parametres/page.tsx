import type { Metadata } from "next";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import ParametresContent from "@/components/dashboard/ParametresContent";
export const metadata: Metadata = { title: "Paramètres — Dashboard ChopChop" };
export default function ParametresPage() {
  return <DashboardLayout><ParametresContent /></DashboardLayout>;
}
