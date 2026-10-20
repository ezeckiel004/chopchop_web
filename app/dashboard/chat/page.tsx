import type { Metadata } from "next";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import ChatContent from "@/components/dashboard/ChatContent";

export const metadata: Metadata = { title: "Chat Client — Dashboard ChopChop" };

export default function ChatPage() {
  return (
    <DashboardLayout>
      <ChatContent />
    </DashboardLayout>
  );
}
