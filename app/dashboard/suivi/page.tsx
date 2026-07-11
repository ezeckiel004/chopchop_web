import type { Metadata } from "next";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import SuiviCommandesContent from "@/components/dashboard/SuiviCommandesContent";

export const metadata: Metadata = {
  title: "Suivi en direct — Dashboard ChopChop",
  description: "Suivez et gérez vos commandes en temps réel depuis le dashboard ChopChop",
};

export default function SuiviCommandesPage() {
  return (
    <DashboardLayout>
      <SuiviCommandesContent />
    </DashboardLayout>
  );
}
