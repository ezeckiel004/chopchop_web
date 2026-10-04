import type { Metadata } from "next";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import FinancesContent from "@/components/dashboard/FinancesContent";

export const metadata: Metadata = {
  title: "Finances & Solde — Dashboard ChopChop",
};

export default function FinancesPage() {
  return (
    <DashboardLayout>
      <FinancesContent />
    </DashboardLayout>
  );
}
