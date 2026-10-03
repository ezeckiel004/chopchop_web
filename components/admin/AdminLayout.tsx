"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Store,
  CreditCard,
  BarChart3,
  Users,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  Bell,
  LogOut,
  Menu,
  X,
  LifeBuoy,
  Network,
  Lock,
  Settings,
  Map
} from "lucide-react";

import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { ThemeToggle } from "@/components/ThemeToggle";

const navItems = [
  { icon: <Store size={20} />, label: "Restaurants", href: "/admin/restaurants" },
  { icon: <CreditCard size={20} />, label: "Abonnements", href: "/admin/abonnements" },
  { icon: <BarChart3 size={20} />, label: "Statistiques", href: "/admin/statistiques" },
  { icon: <Users size={20} />, label: "Utilisateurs & Équipe", href: "/admin/equipe" },
  { icon: <ShieldAlert size={20} />, label: "Modération", href: "/admin/moderation" },
  { icon: <ShieldAlert size={20} />, label: "KYC Livreurs", href: "/admin/kyc" },
  { icon: <LifeBuoy size={20} />, label: "Support", href: "/admin/support" },
  { icon: <Network size={20} />, label: "Intégrations", href: "/admin/integrations" },
  { icon: <Lock size={20} />, label: "Sécurité", href: "/admin/securite" },
  { icon: <Settings size={20} />, label: "Paramètres", href: "/admin/parametres" },
  { icon: <Map size={20} />, label: "Roadmap", href: "/admin/roadmap" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <ProtectedRoute allowedRoles={["SUPERADMIN"]}>
      <div className="flex min-h-screen bg-gray-50 dark:bg-[#111111] font-sans text-gray-900 dark:text-white selection:bg-red-500/30">
        
        {/* Mobile Header */}
        <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white dark:bg-[#1A1A1A]/80 backdrop-blur-md border-b border-gray-200 dark:border-[#2D2D2D] z-40 flex items-center justify-between px-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-[#E8181B] to-[#FF6B35] rounded-xl flex items-center justify-center text-white font-black font-condensed text-lg shadow-lg shadow-red-500/20 shrink-0">
              SA
            </div>
            <span className="font-condensed font-extrabold text-2xl tracking-tight text-gray-900 dark:text-white">
              ChopChop <span className="text-[#E8181B]">Admin</span>
            </span>
          </div>
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:bg-[#2D2D2D] transition-colors focus:outline-none focus:ring-2 focus:ring-[#E8181B]/50"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Overlay */}
        {mobileMenuOpen && (
          <div 
            className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-40 lg:hidden transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`
            fixed top-0 left-0 h-full bg-white dark:bg-[#1A1A1A]/95 backdrop-blur-xl border-r border-gray-200 dark:border-[#2D2D2D] z-50 flex flex-col shadow-2xl lg:shadow-[2px_0_12px_rgba(0,0,0,0.04)]
            transition-all duration-300 ease-in-out
            ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
            ${collapsed ? "lg:w-[88px]" : "lg:w-[260px]"}
            w-[280px]
          `}
        >
          {/* Logo */}
          <div className="p-5 flex items-center gap-3 border-b border-gray-100 dark:border-[#2D2D2D] h-20 shrink-0">
            <div className="w-10 h-10 bg-gradient-to-br from-[#E8181B] to-[#FF6B35] rounded-xl flex items-center justify-center text-white font-black font-condensed text-lg shrink-0 shadow-lg shadow-red-500/20">
              SA
            </div>
            <span className={`font-condensed font-extrabold text-2xl tracking-tight text-gray-900 dark:text-white whitespace-nowrap transition-opacity duration-200 ${collapsed ? "lg:opacity-0 lg:w-0 lg:overflow-hidden" : "opacity-100"}`}>
              ChopChop <span className="text-[#E8181B]">Admin</span>
            </span>
          </div>

          {/* Nav items */}
          <nav className="flex-1 p-4 flex flex-col gap-1.5 overflow-y-auto no-scrollbar">
            {navItems.map((item) => {
              const isActive = pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  className={`
                    group relative flex items-center gap-3.5 px-3.5 py-3 rounded-xl transition-all duration-200 font-medium text-[15px]
                    ${isActive 
                      ? "bg-red-50 text-[#E8181B] shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] shadow-sm" 
                      : "text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:bg-[#111111] hover:text-gray-900 dark:text-white"}
                  `}
                >
                  {isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-[#E8181B] rounded-r-md shadow-[0_0_8px_rgba(232,24,27,0.5)]" />
                  )}
                  <span className={`shrink-0 transition-transform duration-200 ${isActive ? "scale-110" : "group-hover:scale-110"}`}>
                    {item.icon}
                  </span>
                  <span className={`whitespace-nowrap transition-opacity duration-200 ${collapsed ? "lg:opacity-0 lg:hidden" : "opacity-100"}`}>
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Bottom actions */}
          <div className="p-4 border-t border-gray-100 dark:border-[#2D2D2D] flex flex-col gap-1.5 shrink-0">
            <div className="flex items-center justify-between mb-2 px-2">
              {!collapsed && <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Thème</span>}
              <ThemeToggle />
            </div>
            <button
              title={collapsed ? "Alertes Système" : undefined}
              className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#111111] hover:text-gray-900 dark:hover:text-white transition-colors w-full font-medium text-[15px] group"
            >
              <span className="group-hover:rotate-12 transition-transform">
                <Bell size={20} />
              </span>
              <span className={`whitespace-nowrap transition-opacity duration-200 ${collapsed ? "lg:opacity-0 lg:hidden" : "opacity-100"}`}>
                Alertes Système
              </span>
            </button>
            <Link
              href="/login"
              title={collapsed ? "Déconnexion" : undefined}
              onClick={() => {
                const { logout } = require('@/store/auth').useAuthStore.getState();
                logout();
              }}
              className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-colors w-full font-medium text-[15px]"
            >
              <LogOut size={20} />
              <span className={`whitespace-nowrap transition-opacity duration-200 ${collapsed ? "lg:opacity-0 lg:hidden" : "opacity-100"}`}>
                Déconnexion
              </span>
            </Link>
          </div>

          {/* Collapse button (Desktop only) */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex absolute -right-4 top-24 w-8 h-8 rounded-full bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#2D2D2D] items-center justify-center text-gray-400 hover:text-[#E8181B] hover:border-[#E8181B] hover:shadow-md transition-all z-10"
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </aside>

        {/* Main content */}
        <main
          className={`
            flex-1 min-h-screen transition-all duration-300 ease-in-out
            pt-16 lg:pt-0
            ${collapsed ? "lg:ml-[88px]" : "lg:ml-[260px]"}
          `}
        >
          <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
