"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: ("staff" | "manager" | "superadmin")[];
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    // Basic protection logic relying on client store
    if (!isAuthenticated || !user) {
      router.push("/login");
    } else if (!allowedRoles.includes(user.role as any)) {
      // User is authenticated but doesn't have the right role
      if (user.role === "superadmin") {
        router.push("/admin/restaurants");
      } else {
        router.push("/dashboard/commandes");
      }
    } else {
      setIsChecking(false);
    }
  }, [isAuthenticated, user, router, allowedRoles]);

  if (isChecking) {
    return (
      <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#F5F5F5" }}>
        <Loader2 size={32} className="animate-spin" color="#E8181B" />
      </div>
    );
  }

  return <>{children}</>;
}
