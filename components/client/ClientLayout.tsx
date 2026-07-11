"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ShoppingBag, User, Star, LogOut, Menu, X, ChevronRight, Home, Settings
} from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { ThemeToggle } from "@/components/ThemeToggle";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

const navItems = [
  { icon: <ShoppingBag size={20} />, label: "Mes commandes", href: "/compte/commandes" },
  { icon: <User size={20} />, label: "Mon profil", href: "/compte/profil" },
  { icon: <Star size={20} />, label: "Mes points", href: "/compte/fidelite" },
  { icon: <Settings size={20} />, label: "Paramètres", href: "/compte/parametres" },
];

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const initials = user
    ? `${user.firstName?.charAt(0) ?? ""}${user.lastName?.charAt(0) ?? ""}`.toUpperCase()
    : "?";

  return (
    <ProtectedRoute allowedRoles={["CLIENT"]}>
      <div className="min-h-screen bg-gray-50 dark:bg-[#111111] font-sans text-gray-900 dark:text-white">

        {/* Mobile top bar */}
        <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white dark:bg-[#1A1A1A] border-b border-gray-200 dark:border-[#2D2D2D] z-40 flex items-center justify-between px-4 shadow-sm">
          <Link href="/" className="flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-[#E8181B] transition-colors text-sm font-semibold">
            <Home size={18} /> Accueil
          </Link>
          <span className="font-['Barlow_Condensed',sans-serif] font-black text-xl text-gray-900 dark:text-white">
            Mon <span className="text-[#E8181B]">Compte</span>
          </span>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#2D2D2D] transition-colors"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Mobile overlay */}
        {mobileOpen && (
          <div className="fixed inset-0 bg-gray-900/40 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
        )}

        <div className="flex">
          {/* Sidebar */}
          <aside className={`
            fixed top-0 left-0 h-full bg-white dark:bg-[#1A1A1A] border-r border-gray-200 dark:border-[#2D2D2D] z-50 flex flex-col shadow-xl
            transition-transform duration-300 w-[280px]
            ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          `}>
            {/* Profile */}
            <div className="p-6 bg-gradient-to-br from-[#E8181B] to-[#FF6B35]">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center font-black text-white text-xl font-['Barlow_Condensed',sans-serif] shadow-lg">
                  {initials}
                </div>
                <div className="overflow-hidden">
                  <div className="font-bold text-white text-lg leading-tight truncate">
                    {user?.firstName} {user?.lastName}
                  </div>
                  <div className="text-white/70 text-xs mt-0.5 font-semibold">Client ChopChop</div>
                </div>
              </div>
            </div>

            {/* Nav */}
            <nav className="flex-1 p-4 flex flex-col gap-1 overflow-y-auto">
              {navItems.map((item) => {
                const isActive = pathname?.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`group flex items-center gap-3.5 px-4 py-3 rounded-xl text-[15px] font-medium transition-all duration-200 ${
                      isActive
                        ? "bg-red-50 dark:bg-red-900/20 text-[#E8181B] shadow-sm"
                        : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#111111] hover:text-gray-900 dark:hover:text-white"
                    }`}
                  >
                    {isActive && <div className="absolute left-0 w-1.5 h-6 bg-[#E8181B] rounded-r-md" />}
                    <span className={`shrink-0 transition-transform ${isActive ? "scale-110" : "group-hover:scale-110"}`}>
                      {item.icon}
                    </span>
                    <span className="flex-1">{item.label}</span>
                    {isActive && <ChevronRight size={15} className="text-[#E8181B]" />}
                  </Link>
                );
              })}
            </nav>

            {/* Bottom */}
            <div className="p-4 border-t border-gray-100 dark:border-[#2D2D2D] flex flex-col gap-2">
              <div className="flex items-center justify-between px-2 mb-1">
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Thème</span>
                <ThemeToggle />
              </div>
              <Link
                href="/"
                className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#111111] hover:text-gray-800 dark:hover:text-white transition-colors text-sm font-medium"
              >
                <Home size={18} /> Retour à l'accueil
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors w-full text-sm font-medium"
              >
                <LogOut size={18} /> Déconnexion
              </button>
            </div>
          </aside>

          {/* Main */}
          <main className="flex-1 min-h-screen pt-16 lg:pt-0 lg:ml-[280px]">
            {children}
          </main>
        </div>

        {/* Mobile bottom nav */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-[#1A1A1A] border-t border-gray-200 dark:border-[#2D2D2D] z-30 flex">
          {navItems.map((item) => {
            const isActive = pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs font-semibold transition-colors ${
                  isActive ? "text-[#E8181B]" : "text-gray-500 dark:text-gray-400"
                }`}
              >
                <span className={`transition-transform ${isActive ? "scale-110" : ""}`}>{item.icon}</span>
                <span>{item.label.split(" ").slice(-1)[0]}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </ProtectedRoute>
  );
}
