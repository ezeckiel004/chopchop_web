import type { Metadata } from "next";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import SuiviCommandesContent from "@/components/dashboard/SuiviCommandesContent";

export const metadata: Metadata = {
  title: "Commandes — Dashboard ChopChop",
  description: "Gérez vos commandes en cours depuis le dashboard ChopChop",
};

export default function DashboardCommandesPage() {
  return (
    <DashboardLayout>
      <SuiviCommandesContent />
    </DashboardLayout>
  );
}
