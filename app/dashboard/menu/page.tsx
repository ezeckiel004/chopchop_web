import type { Metadata } from "next";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import MenuDashContent from "@/components/dashboard/MenuDashContent";

export const metadata: Metadata = { title: "Menu — Dashboard ChopChop" };

export default function MenuDashPage() {
  return <DashboardLayout><MenuDashContent /></DashboardLayout>;
}
