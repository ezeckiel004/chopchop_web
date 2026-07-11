import type { Metadata } from "next";
import ParametresClientContent from "@/components/client/ParametresClientContent";

export const metadata: Metadata = {
  title: "Paramètres — ChopChop",
  description: "Gérez vos paramètres de compte client.",
};

export default function ParametresClientPage() {
  return <ParametresClientContent />;
}
