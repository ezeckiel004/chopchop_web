import type { Metadata } from "next";
import MonProfilContent from "@/components/client/MonProfilContent";

export const metadata: Metadata = {
  title: "Mon profil — ChopChop",
  description: "Gérez votre profil client ChopChop.",
};

export default function MonProfilPage() {
  return <MonProfilContent />;
}
