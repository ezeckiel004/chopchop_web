"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShoppingBag,
  LayoutGrid,
  BarChart3,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  X,
  Tag,
  Megaphone,
  Store,
  Gift,
  CreditCard,
  HelpCircle,
  Radio,
  CalendarDays,
  Shield,
  Share2,
  ChevronDown,
  Check,
  MessageCircle,
  Wallet
} from "lucide-react";

import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { ThemeToggle } from "@/components/ThemeToggle";
import NotificationBell from "@/components/dashboard/NotificationBell";
import { usePushNotifications } from "@/hooks/usePushNotifications";

import { useAuthStore } from "@/store/auth";
import { useRestaurantStore } from "@/store/restaurant";
import { api } from "@/lib/api";
import { normalizeHex, darkenColor } from "@/lib/colorUtils";

const navItems = [
  { icon: <Radio size={20} />, label: "Suivi en direct", href: "/dashboard/suivi", managerOnly: false },
  { icon: <ShoppingBag size={20} />, label: "Commandes", href: "/dashboard/commandes", managerOnly: false },
  { icon: <LayoutGrid size={20} />, label: "Menu", href: "/dashboard/menu", managerOnly: false },
  { icon: <CalendarDays size={20} />, label: "Réservations", href: "/dashboard/reservations", managerOnly: true },
  { icon: <Store size={20} />, label: "Établissements", href: "/dashboard/etablissements", managerOnly: true },
  { icon: <Tag size={20} />, label: "Promotions", href: "/dashboard/promotions", managerOnly: true },
  { icon: <Megaphone size={20} />, label: "Posts", href: "/dashboard/posts", managerOnly: true },
  { icon: <Gift size={20} />, label: "Fidélité", href: "/dashboard/fidelite", managerOnly: true },
  { icon: <Users size={20} />, label: "Équipe", href: "/dashboard/equipe", managerOnly: false },
  { icon: <BarChart3 size={20} />, label: "Statistiques", href: "/dashboard/statistiques", managerOnly: true },
  { icon: <Wallet size={20} />, label: "Finances & Solde", href: "/dashboard/finances", managerOnly: true },
  { icon: <CreditCard size={20} />, label: "Abonnement", href: "/dashboard/abonnement", managerOnly: true },
  { icon: <HelpCircle size={20} />, label: "FAQ", href: "/dashboard/faq", managerOnly: true },
  { icon: <Shield size={20} />, label: "Modération", href: "/dashboard/moderation", managerOnly: true },
  { icon: <Share2 size={20} />, label: "Parrainage", href: "/dashboard/parrainage", managerOnly: true },
  { icon: <MessageCircle size={20} />, label: "Chat", href: "/dashboard/chat", managerOnly: true },
  { icon: <Settings size={20} />, label: "Paramètres", href: "/dashboard/settings", managerOnly: true },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, accessToken } = useAuthStore();
  const isManager = user?.role === 'MANAGER';
  const {
    restaurantId,
    restaurants,
    setRestaurants,
    selectRestaurant,
    themeColor,
    updateCurrentRestaurantSettings
  } = useRestaurantStore();
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const currentRestaurant = restaurants.find(r => r.id === restaurantId);

  const { unreadCount, requestPermission, fetchUnreadCount } = usePushNotifications();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      requestPermission();
    }
  }, [requestPermission]);

  useEffect(() => {
    if ((isManager || user?.role === 'STAFF') && accessToken) {
      api.get<any[]>('/manager/restaurants')
      .then(data => {
        if (Array.isArray(data)) {
          const uniqueMap = new Map();
          for (const r of data) {
            if (r && r.id && !uniqueMap.has(r.id)) {
              uniqueMap.set(r.id, {
                id: r.id,
                name: r.name,
                slug: r.slug,
                logoUrl: r.logoUrl,
                status: r.status,
                ownership: r.ownership,
                settings: r.settings,
                _count: r._count,
              });
            }
          }
          setRestaurants(Array.from(uniqueMap.values()));
        }
      })
      .catch(err => console.error(err));
    }
  }, [isManager, user?.role, accessToken, setRestaurants]);

  // Ensure freshest settings (including themeColor) are synced for the selected restaurant
  useEffect(() => {
    if (accessToken && restaurantId) {
      api.get<any>('/manager/settings')
        .then(data => {
          if (data && data.themeColor) {
            updateCurrentRestaurantSettings({
              themeColor: data.themeColor,
              fontFamily: data.fontFamily,
              template: data.template,
              language: data.language,
            });
          }
        })
        .catch(() => {});
    }
  }, [accessToken, restaurantId, updateCurrentRestaurantSettings]);

  const filteredNavItems = navItems.filter(item => isManager || !item.managerOnly);

  const activeTheme = normalizeHex(currentRestaurant?.settings?.themeColor || themeColor || "#E8181B");
  const themeHover = darkenColor(activeTheme, 12);
  const themeLight = `${activeTheme}18`;
  const themeLight20 = `${activeTheme}33`;
  const themeBorder = `${activeTheme}4d`;
  const themeShadow = `${activeTheme}40`;

  return (
    <ProtectedRoute allowedRoles={["STAFF", "MANAGER"]}>
      <div 
        className="dashboard-theme flex min-h-screen bg-gray-50 dark:bg-[#111111] font-sans text-gray-900 dark:text-white"
        style={{
          '--theme-primary': activeTheme,
          '--theme-primary-hover': themeHover,
          '--theme-primary-light': themeLight,
          '--theme-primary-20': themeLight20,
          '--theme-primary-border': themeBorder,
          '--theme-primary-shadow': themeShadow,
        } as React.CSSProperties}
      >
        
        {/* Mobile Header */}
        <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white dark:bg-[#1A1A1A]/80 backdrop-blur-md border-b border-gray-200 dark:border-[#2D2D2D] z-40 flex items-center justify-between px-4 shadow-sm">
          <div className="flex items-center gap-3">
            {currentRestaurant?.logoUrl ? (
              <img src={currentRestaurant.logoUrl} alt="Logo" className="w-10 h-10 rounded-xl object-cover shrink-0 shadow-sm border border-gray-200 dark:border-[#2D2D2D]" />
            ) : (
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black font-condensed text-lg shadow-lg shrink-0"
                style={{
                  background: `linear-gradient(135deg, ${activeTheme}, ${darkenColor(activeTheme, 20)})`,
                  boxShadow: `0 6px 16px ${themeShadow}`
                }}
              >
                {currentRestaurant?.name ? currentRestaurant.name.substring(0, 2).toUpperCase() : 'CC'}
              </div>
            )}
            <span className="font-condensed font-extrabold text-2xl tracking-tight text-gray-900 dark:text-white truncate max-w-[200px]">
              {currentRestaurant?.name ? currentRestaurant.name : <>Chop<span style={{ color: activeTheme }}>Chop</span></>}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <NotificationBell unreadCount={unreadCount} onRefresh={fetchUnreadCount} />
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:bg-[#2D2D2D] transition-colors focus:outline-none focus:ring-2"
              style={{ '--tw-ring-color': activeTheme } as any}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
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
          {/* Logo / Restaurant Switcher */}
          <div className="relative shrink-0 border-b border-gray-100 dark:border-[#2D2D2D]">
            <button
              onClick={() => isManager && restaurants.length > 1 && setSwitcherOpen(!switcherOpen)}
              className={`p-5 flex items-center gap-3 w-full h-20 overflow-hidden transition-colors ${isManager && restaurants.length > 1 ? 'hover:bg-gray-50 dark:hover:bg-[#111111] cursor-pointer' : 'cursor-default'}`}
            >
              {currentRestaurant?.logoUrl ? (
                <img src={currentRestaurant.logoUrl} alt="Logo" className="w-10 h-10 rounded-xl object-cover shrink-0 shadow-sm border border-gray-200 dark:border-[#2D2D2D]" />
              ) : (
                <div 
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black font-condensed text-lg shrink-0 shadow-lg"
                  style={{
                    background: `linear-gradient(135deg, ${activeTheme}, ${darkenColor(activeTheme, 20)})`,
                    boxShadow: `0 6px 16px ${themeShadow}`
                  }}
                >
                  {currentRestaurant?.name ? currentRestaurant.name.substring(0, 2).toUpperCase() : 'CC'}
                </div>
              )}
              <span className={`font-condensed font-extrabold text-xl tracking-tight whitespace-nowrap transition-opacity duration-200 truncate flex-1 text-left ${collapsed ? "lg:opacity-0 lg:w-0 lg:overflow-hidden" : "opacity-100"}`}>
                {currentRestaurant?.name ? currentRestaurant.name : <>Chop<span style={{ color: activeTheme }}>Chop</span></>}
              </span>
              {isManager && restaurants.length > 1 && !collapsed && (
                <ChevronDown size={16} className={`shrink-0 text-gray-400 transition-transform ${switcherOpen ? 'rotate-180' : ''}`} />
              )}
            </button>
            {switcherOpen && restaurants.length > 1 && (
              <div className="absolute top-full left-0 right-0 bg-white dark:bg-[#1A1A1A] border-b border-gray-200 dark:border-[#2D2D2D] shadow-lg z-50 max-h-60 overflow-y-auto">
                {restaurants.map(r => (
                  <button
                    key={r.id}
                    onClick={() => { selectRestaurant(r.id); setSwitcherOpen(false); }}
                    className="w-full flex items-center gap-3 px-5 py-3 hover:bg-gray-50 dark:hover:bg-[#111111] transition-colors text-left"
                  >
                    {r.logoUrl ? (
                      <img src={r.logoUrl} alt="" className="w-8 h-8 rounded-lg object-cover shrink-0" />
                    ) : (
                      <div 
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0"
                        style={{ background: `linear-gradient(135deg, ${activeTheme}, ${darkenColor(activeTheme, 20)})` }}
                      >
                        {r.name.substring(0, 2).toUpperCase()}
                      </div>
                    )}
                    <span className="flex-1 truncate text-sm font-medium">{r.name}</span>
                    {r.id === restaurantId && <Check size={16} className="shrink-0" style={{ color: activeTheme }} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Nav items */}
          <nav className="flex-1 p-4 flex flex-col gap-1.5 overflow-y-auto no-scrollbar">
            {filteredNavItems.map((item) => {
              const isActive = pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  className={`
                    group relative flex items-center gap-3.5 px-3.5 py-3 rounded-xl transition-all duration-200 font-medium text-[15px]
                    ${isActive 
                      ? "shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] shadow-sm font-semibold" 
                      : "text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#111111] hover:text-gray-900 dark:hover:text-white"}
                  `}
                  style={isActive ? {
                    backgroundColor: themeLight,
                    color: activeTheme,
                  } : undefined}
                >
                  {isActive && (
                    <div 
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-6 rounded-r-md transition-all" 
                      style={{ backgroundColor: activeTheme, boxShadow: `0 0 8px ${activeTheme}80` }}
                    />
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
            <Link
              href="/dashboard/notifications"
              title={collapsed ? "Notifications" : undefined}
              className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#111111] hover:text-gray-900 dark:hover:text-white transition-colors w-full font-medium text-[15px] group relative"
            >
              <span className="group-hover:rotate-12 transition-transform relative">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
                {unreadCount > 0 && (
                  <span 
                    className="absolute -top-1.5 -right-1.5 text-white text-[9px] font-bold min-w-[16px] h-[16px] rounded-full flex items-center justify-center px-0.5"
                    style={{ backgroundColor: activeTheme }}
                  >
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </span>
              <span className={`whitespace-nowrap transition-opacity duration-200 ${collapsed ? "lg:opacity-0 lg:hidden" : "opacity-100"}`}>
                Notifications
              </span>
            </Link>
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
            className="hidden lg:flex absolute -right-4 top-24 w-8 h-8 rounded-full bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#2D2D2D] items-center justify-center text-gray-400 hover:shadow-md transition-all z-10"
            onMouseEnter={(e) => {
              e.currentTarget.style.color = activeTheme;
              e.currentTarget.style.borderColor = activeTheme;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "";
              e.currentTarget.style.borderColor = "";
            }}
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
