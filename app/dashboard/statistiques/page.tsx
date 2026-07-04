import type { Metadata } from "next";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import StatistiquesContent from "@/components/dashboard/StatistiquesContent";

export const metadata: Metadata = {
  title: "Statistiques — Dashboard ChopChop",
};

export default function StatistiquesPage() {
  return (
    <DashboardLayout>
      <StatistiquesContent />
    </DashboardLayout>
  );
}
