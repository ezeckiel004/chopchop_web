import type { Metadata } from "next";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import HistoriqueContent from "@/components/dashboard/HistoriqueContent";

export const metadata: Metadata = { title: "Historique des Commandes — Dashboard ChopChop" };

export default function HistoriquePage() {
  return <DashboardLayout><HistoriqueContent /></DashboardLayout>;
}
