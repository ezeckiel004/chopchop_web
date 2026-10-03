"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: ("STAFF" | "MANAGER" | "SUPERADMIN" | "CLIENT" | "DRIVER")[];
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, user, _hasHydrated } = useAuthStore();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  // We stringify allowedRoles to prevent infinite re-renders due to array reference changes
  const allowedRolesStr = allowedRoles.join(',');

  useEffect(() => {
    if (!_hasHydrated) return;

    if (!isAuthenticated || !user) {
      router.push("/login");
    } else {
      const userRole = user.role?.toUpperCase()?.trim() || "";
      if (!allowedRolesStr.split(',').includes(userRole)) {
        if (userRole === "SUPERADMIN") {
          router.push("/admin/restaurants");
        } else if (userRole === "STAFF" || userRole === "MANAGER") {
          router.push("/dashboard/commandes");
        } else if (userRole === "CLIENT") {
          router.push("/compte/commandes");
        } else if (userRole === "DRIVER") {
          router.push("/livreur");
        } else {
          router.push("/");
        }
      } else {
        setIsChecking(false);
      }
    }
  }, [isAuthenticated, user, router, allowedRolesStr, _hasHydrated]);

  if (isChecking) {
    return (
      <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#F5F5F5" }}>
        <Loader2 size={32} className="animate-spin" color="#E8181B" />
      </div>
    );
  }

  return <>{children}</>;
}
