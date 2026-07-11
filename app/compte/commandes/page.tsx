import type { Metadata } from "next";
import MesCommandesContent from "@/components/client/MesCommandesContent";

export const metadata: Metadata = {
  title: "Mes commandes — ChopChop",
  description: "Suivez l'état de vos commandes ChopChop en temps réel.",
};

export default function MesCommandesPage() {
  return <MesCommandesContent />;
}
