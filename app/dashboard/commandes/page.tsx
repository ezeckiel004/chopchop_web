import type { Metadata } from "next";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import CommandesContent from "@/components/dashboard/CommandesContent";

export const metadata: Metadata = {
  title: "Commandes — Dashboard ChopChop",
  description: "Gérez vos commandes en cours depuis le dashboard ChopChop",
};

export default function DashboardCommandesPage() {
  return (
    <DashboardLayout>
      <CommandesContent />
    </DashboardLayout>
  );
}
