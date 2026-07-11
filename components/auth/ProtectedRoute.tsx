"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: ("STAFF" | "MANAGER" | "SUPERADMIN" | "CLIENT")[];
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, user, _hasHydrated } = useAuthStore();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  // We stringify allowedRoles to prevent infinite re-renders due to array reference changes
  const allowedRolesStr = allowedRoles.join(',');

  useEffect(() => {
    if (!_hasHydrated) return;

    // Basic protection logic relying on client store
    if (!isAuthenticated || !user) {
      window.location.href = "/login";
    } else {
      const userRole = user.role?.toUpperCase()?.trim() || "";
      if (!allowedRolesStr.split(',').includes(userRole)) {
        // User is authenticated but doesn't have the right role
        if (userRole === "SUPERADMIN") {
          window.location.href = "/admin/restaurants";
        } else if (userRole === "STAFF" || userRole === "MANAGER") {
          window.location.href = "/dashboard/commandes";
        } else if (userRole === "CLIENT") {
          window.location.href = "/compte/commandes";
        } else {
          window.location.href = "/";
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
