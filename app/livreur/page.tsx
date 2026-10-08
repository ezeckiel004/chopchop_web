"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Bike,
  Wallet,
  Clock,
  ArrowRight,
  ShieldCheck,
  MapPin,
  Phone,
  RefreshCw,
  LogOut,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  User,
  Save,
  UploadCloud,
  FileCheck,
  CheckCircle2,
  AlertCircle,
  FileText,
  Mail,
} from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { api } from "@/lib/api";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { ThemeToggle } from "@/components/ThemeToggle";
import PhoneInput from "@/components/ui/PhoneInput";
import DeliveryTrackingModal from "@/components/client/DeliveryTrackingModal";

const navItems = [
  { id: "deliveries", icon: <Bike size={20} />, label: "Courses & Livraisons" },
  { id: "wallet", icon: <Wallet size={20} />, label: "Portefeuille & Gains" },
  { id: "profile", icon: <ShieldCheck size={20} />, label: "Mon Profil & Dossier KYC" },
];

export default function DriverDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();

  const [activeTab, setActiveTab] = useState<"deliveries" | "wallet" | "profile">("deliveries");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Data states
  const [profile, setProfile] = useState<any>(null);
  const [wallet, setWallet] = useState<any>(null);
  const [availableDeliveries, setAvailableDeliveries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Map & Live GPS Tracking States
  const [mapOrderId, setMapOrderId] = useState<string | null>(null);
  const [gpsSimulationCount, setGpsSimulationCount] = useState<number>(0);

  // Profile Edit Form State
  const [profileForm, setProfileForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    vehicleType: "MOTO",
    registrationNumber: "",
  });

  const [idCardFile, setIdCardFile] = useState<File | null>(null);
  const [idCardPreview, setIdCardPreview] = useState<string | null>(null);

  const [licenseFile, setLicenseFile] = useState<File | null>(null);
  const [licensePreview, setLicensePreview] = useState<string | null>(null);

  const [saveProfileLoading, setSaveProfileLoading] = useState(false);

  // Withdraw form state
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawMethod, setWithdrawMethod] = useState("WAVE");
  const [withdrawPhone, setWithdrawPhone] = useState("");

  // Cash on delivery confirmation state
  const [cashReceivedOrders, setCashReceivedOrders] = useState<{ [orderId: string]: boolean }>({});

  const getFoodPrice = (order: any): number => {
    if (order?.items && order.items.length > 0) {
      const itemsSum = order.items.reduce(
        (sum: number, it: any) =>
          sum + Number(it.unitPriceSnapshot || it.price || 0) * Number(it.quantity || it.qty || 1),
        0
      );
      const discount = Number(order.discountAmount || 0);
      return Math.max(0, itemsSum - discount);
    }
    return Number(order?.totalAmount || 0);
  };

  const cashDeliveries = (profile?.deliveries || []).filter(
    (d: any) => d.order?.paymentMethod === "CASH" && d.status === "DELIVERED"
  );
  const pendingCashDeliveries = cashDeliveries.filter((d: any) => !d.cashRemitted);
  const settledCashDeliveries = cashDeliveries.filter((d: any) => !!d.cashRemitted);

  const totalCashToRemit = pendingCashDeliveries.reduce(
    (sum: number, d: any) => sum + getFoodPrice(d.order),
    0
  );

  const loadData = async () => {
    setLoading(true);
    try {
      const p = await api.get<any>("/drivers/me");
      setProfile(p);
      if (p) {
        setProfileForm({
          firstName: p.user?.firstName || "",
          lastName: p.user?.lastName || "",
          phone: p.user?.phone || "",
          email: p.user?.email || "",
          vehicleType: p.vehicleType || "MOTO",
          registrationNumber: p.registrationNumber || "",
        });
      }

      if (p.kycStatus === "APPROVED") {
        const pool = await api.get<any[]>("/drivers/deliveries/available");
        setAvailableDeliveries(pool);

        const w = await api.get<any>("/wallet/me");
        setWallet(w);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    loadData();
  }, [isAuthenticated]);

  const toggleStatus = async (newStatus: "AVAILABLE" | "OFFLINE") => {
    setActionLoading(true);
    try {
      const updated = await api.patch<any>("/drivers/status", { status: newStatus });
      setProfile({ ...profile, status: updated.status });
      setMessage({
        type: "success",
        text: `Statut mis à jour : ${newStatus === "AVAILABLE" ? "En ligne" : "Hors ligne"}`,
      });
      loadData();
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Erreur lors du changement de statut." });
    } finally {
      setActionLoading(false);
    }
  };

  const handleTestApproveKYC = async () => {
    setActionLoading(true);
    try {
      await api.patch("/drivers/kyc/test-approve", {});
      setMessage({
        type: "success",
        text: "✓ Profil KYC validé et compte passé En Ligne avec succès (Mode Test) !",
      });
      loadData();
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Erreur lors de la validation test." });
    } finally {
      setActionLoading(false);
    }
  };

  const acceptDelivery = async (orderId: string) => {
    setActionLoading(true);
    try {
      await api.post(`/drivers/deliveries/${orderId}/accept`);
      setMessage({ type: "success", text: "Livraison acceptée et prise en charge !" });
      loadData();
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Impossible d'accepter cette livraison." });
    } finally {
      setActionLoading(false);
    }
  };

  const updateDeliveryStatus = async (
    orderId: string,
    status: "PICKED_UP" | "DELIVERED",
    isCash?: boolean
  ) => {
    if (status === "DELIVERED" && isCash && !cashReceivedOrders[orderId]) {
      alert("⚠️ Encaissement obligatoire : Veuillez cocher la case confirmant la réception du paiement en espèces avant de valider la livraison.");
      return;
    }

    setActionLoading(true);
    try {
      await api.patch(`/drivers/deliveries/${orderId}/status`, {
        status,
        cashCollected: isCash ? !!cashReceivedOrders[orderId] : undefined,
      });
      setMessage({
        type: "success",
        text:
          status === "PICKED_UP"
            ? "Commande récupérée en cuisine !"
            : isCash
            ? "Livraison terminée et espèces encaissées avec succès ! Vos gains ont été crédités sur votre Wallet."
            : "Commande marquée comme livrée ! Vos gains ont été crédités sur votre Wallet.",
      });
      loadData();
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Erreur lors de la mise à jour du statut." });
    } finally {
      setActionLoading(false);
    }
  };

  // Watch real GPS position when delivery is active
  useEffect(() => {
    if (typeof window === "undefined" || !navigator.geolocation) return;
    const activeDelivery = profile?.deliveries?.find((d: any) => d.status === "PICKED_UP" || d.status === "ASSIGNED");
    if (!activeDelivery) return;

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        api.patch("/drivers/location", {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          orderId: activeDelivery.orderId,
        }).catch(() => {});
      },
      (err) => console.log("GPS watcher error / permission denied:", err),
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [profile?.deliveries]);

  const handleSimulateGps = async (orderId: string) => {
    setActionLoading(true);
    try {
      const nextCount = gpsSimulationCount + 1;
      setGpsSimulationCount(nextCount);
      // Simulate movement around Cotonou towards destination
      const baseLat = 6.3654;
      const baseLng = 2.4183;
      const offset = (nextCount * 0.002) % 0.015;
      const lat = baseLat + offset;
      const lng = baseLng + offset * 0.8;

      await api.patch("/drivers/location", { lat, lng, orderId });
      setMessage({
        type: "success",
        text: `Position GPS transmise en direct au client ! (Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)})`,
      });
    } catch (e: any) {
      setMessage({ type: "error", text: e.message || "Erreur lors de l envoi GPS" });
    } finally {
      setActionLoading(false);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!withdrawAmount || Number(withdrawAmount) < 500) {
      setMessage({ type: "error", text: "Le montant minimum de retrait est de 500 FCFA." });
      return;
    }

    setActionLoading(true);
    try {
      const res = await api.post<any>("/wallet/withdraw", {
        amount: Number(withdrawAmount),
        method: withdrawMethod,
        phoneNumber: withdrawPhone || (user as any)?.phone || "",
      });
      setMessage({ type: "success", text: res.message });
      setWithdrawAmount("");
      loadData();
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Erreur lors du retrait." });
    } finally {
      setActionLoading(false);
    }
  };

  // Helper pour téléverser un fichier sur Cloudflare R2
  const uploadSingleFile = async (file: File): Promise<string> => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await api.upload<{ url: string }>("/upload", fd);
    return res.url;
  };

  // Gestion des prévisualisations
  const handleIdCardChange = (file: File | undefined) => {
    if (!file) return;
    setIdCardFile(file);
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => setIdCardPreview(reader.result as string);
      reader.readAsDataURL(file);
    } else {
      setIdCardPreview(null);
    }
  };

  const handleLicenseChange = (file: File | undefined) => {
    if (!file) return;
    setLicenseFile(file);
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => setLicensePreview(reader.result as string);
      reader.readAsDataURL(file);
    } else {
      setLicensePreview(null);
    }
  };

  // Sauvegarde des modifications du profil livreur
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveProfileLoading(true);
    setMessage(null);

    try {
      let identityCardUrl = profile?.identityCardUrl;
      if (idCardFile) {
        identityCardUrl = await uploadSingleFile(idCardFile);
      }

      let drivingLicenseUrl = profile?.drivingLicenseUrl;
      if (licenseFile) {
        drivingLicenseUrl = await uploadSingleFile(licenseFile);
      }

      const updated = await api.patch<any>("/drivers/me", {
        firstName: profileForm.firstName,
        lastName: profileForm.lastName,
        phone: profileForm.phone,
        email: profileForm.email || undefined,
        vehicleType: profileForm.vehicleType,
        registrationNumber: profileForm.registrationNumber || undefined,
        identityCardUrl,
        drivingLicenseUrl,
      });

      setProfile(updated);
      setIdCardFile(null);
      setIdCardPreview(null);
      setLicenseFile(null);
      setLicensePreview(null);

      setMessage({
        type: "success",
        text: "Vos informations personnelles et documents ont été mis à jour avec succès !",
      });

      // Mettre à jour le store utilisateur local
      useAuthStore.setState({
        user: {
          ...user,
          firstName: profileForm.firstName,
          lastName: profileForm.lastName,
          phone: profileForm.phone,
          email: profileForm.email,
        } as any,
      });
    } catch (err: any) {
      setMessage({
        type: "error",
        text: err.message || "Erreur lors de la mise à jour de vos informations.",
      });
    } finally {
      setSaveProfileLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#111111] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-[#E8181B] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">Chargement de votre espace livreur...</p>
        </div>
      </div>
    );
  }

  return (
    <ProtectedRoute allowedRoles={["DRIVER", "SUPERADMIN"]}>
      <div className="flex min-h-screen bg-gray-50 dark:bg-[#111111] font-sans text-gray-900 dark:text-white selection:bg-red-500/30">
        
        {/* Mobile Topbar / Header */}
        <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white dark:bg-[#1A1A1A]/90 backdrop-blur-md border-b border-gray-200 dark:border-[#2D2D2D] z-40 flex items-center justify-between px-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-[#E8181B] to-[#FF6B35] rounded-xl flex items-center justify-center text-white font-black text-lg shadow-lg shadow-red-500/20 shrink-0">
              🚀
            </div>
            <span className="font-condensed font-extrabold text-xl tracking-tight text-gray-900 dark:text-white">
              ChopChop <span className="text-[#E8181B]">Livreur</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {profile?.kycStatus === "APPROVED" && (
              <button
                onClick={() => toggleStatus(profile?.status === "AVAILABLE" ? "OFFLINE" : "AVAILABLE")}
                disabled={actionLoading}
                className={`px-3 py-1.5 rounded-full font-bold text-xs flex items-center gap-1.5 transition-all shadow-sm ${
                  profile?.status === "AVAILABLE"
                    ? "bg-green-500 text-white"
                    : "bg-gray-200 dark:bg-[#2D2D2D] text-gray-700 dark:text-gray-300"
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${profile?.status === "AVAILABLE" ? "bg-white animate-pulse" : "bg-gray-400"}`} />
                {profile?.status === "AVAILABLE" ? "En ligne" : "Hors ligne"}
              </button>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#2D2D2D] transition-colors"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Overlay */}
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
          {/* Sidebar Header / Logo */}
          <div className="p-5 flex items-center gap-3 border-b border-gray-100 dark:border-[#2D2D2D] h-20 shrink-0">
            <div className="w-10 h-10 bg-gradient-to-br from-[#E8181B] to-[#FF6B35] rounded-xl flex items-center justify-center text-white font-black text-lg shrink-0 shadow-lg shadow-red-500/20">
              🚀
            </div>
            <span
              className={`font-condensed font-extrabold text-2xl tracking-tight text-gray-900 dark:text-white whitespace-nowrap transition-opacity duration-200 ${
                collapsed ? "lg:opacity-0 lg:w-0 lg:overflow-hidden" : "opacity-100"
              }`}
            >
              ChopChop <span className="text-[#E8181B]">Livreur</span>
            </span>
          </div>

          {/* Nav Items */}
          <nav className="flex-1 p-4 flex flex-col gap-1.5 overflow-y-auto no-scrollbar">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id as any);
                    setMobileMenuOpen(false);
                  }}
                  title={collapsed ? item.label : undefined}
                  className={`
                    group relative flex items-center gap-3.5 px-3.5 py-3 rounded-xl transition-all duration-200 font-medium text-[15px] w-full text-left
                    ${
                      isActive
                        ? "bg-red-50 dark:bg-red-900/20 text-[#E8181B] dark:text-red-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] shadow-sm"
                        : "text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#111111] hover:text-gray-900 dark:hover:text-white"
                    }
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
                </button>
              );
            })}
          </nav>

          {/* Bottom Actions */}
          <div className="p-4 border-t border-gray-100 dark:border-[#2D2D2D] flex flex-col gap-1.5 shrink-0">
            <div className="flex items-center justify-between mb-2 px-2">
              {!collapsed && <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Thème</span>}
              <ThemeToggle />
            </div>

            <button
              onClick={loadData}
              title={collapsed ? "Actualiser" : undefined}
              className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#111111] hover:text-gray-900 dark:hover:text-white transition-colors w-full font-medium text-[15px] group"
            >
              <span className="group-hover:rotate-180 transition-transform duration-500">
                <RefreshCw size={20} />
              </span>
              <span className={`whitespace-nowrap transition-opacity duration-200 ${collapsed ? "lg:opacity-0 lg:hidden" : "opacity-100"}`}>
                Actualiser les données
              </span>
            </button>

            <button
              onClick={() => {
                logout();
                router.push("/login");
              }}
              title={collapsed ? "Déconnexion" : undefined}
              className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors w-full font-medium text-[15px]"
            >
              <LogOut size={20} />
              <span className={`whitespace-nowrap transition-opacity duration-200 ${collapsed ? "lg:opacity-0 lg:hidden" : "opacity-100"}`}>
                Déconnexion
              </span>
            </button>
          </div>

          {/* Desktop Collapse Button */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex absolute -right-4 top-24 w-8 h-8 rounded-full bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#2D2D2D] items-center justify-center text-gray-400 hover:text-[#E8181B] hover:border-[#E8181B] hover:shadow-md transition-all z-10"
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </aside>

        {/* Main Content Area */}
        <main
          className={`
            flex-1 min-h-screen transition-all duration-300 ease-in-out
            pt-16 lg:pt-0
            ${collapsed ? "lg:ml-[88px]" : "lg:ml-[260px]"}
          `}
        >
          {/* Topbar (Desktop Header) */}
          <header className="hidden lg:flex sticky top-0 z-30 h-20 bg-white/80 dark:bg-[#1A1A1A]/80 backdrop-blur-xl border-b border-gray-200/80 dark:border-[#2D2D2D] px-8 items-center justify-between shadow-xs">
            <div>
              <h1 className="text-xl font-extrabold text-gray-900 dark:text-white font-display">
                {activeTab === "deliveries" && "Courses & Livraisons"}
                {activeTab === "wallet" && "Portefeuille & Retraits Mobile Money"}
                {activeTab === "profile" && "Gestion du Profil & Dossier KYC"}
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">
                {activeTab === "deliveries" && "Gérez vos courses attribuées et acceptez les demandes de livraison en temps réel."}
                {activeTab === "wallet" && "Consultez vos gains accumulés et effectuez vos demandes de retrait vers Wave ou Mobile Money."}
                {activeTab === "profile" && "Consultez et modifiez vos informations personnelles, votre véhicule et vos documents d'identité."}
              </p>
            </div>

            <div className="flex items-center gap-4">
              {/* Wallet Pill */}
              <div className="bg-gray-100 dark:bg-[#252525] border border-gray-200 dark:border-gray-700 px-4 py-2 rounded-2xl flex items-center gap-2">
                <Wallet className="w-4 h-4 text-[#E8181B]" />
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Solde :</span>
                <span className="text-sm font-black text-gray-900 dark:text-white">
                  {Number(wallet?.balance || 0).toLocaleString()} F
                </span>
              </div>

              {/* Online/Offline Toggle Button */}
              {profile?.kycStatus === "APPROVED" && (
                <button
                  onClick={() => toggleStatus(profile?.status === "AVAILABLE" ? "OFFLINE" : "AVAILABLE")}
                  disabled={actionLoading}
                  className={`px-4 py-2.5 rounded-2xl font-bold text-xs flex items-center gap-2 transition-all shadow-md ${
                    profile?.status === "AVAILABLE"
                      ? "bg-green-500 text-white shadow-green-500/20 hover:bg-green-600"
                      : "bg-gray-200 dark:bg-[#252525] text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-[#303030]"
                  }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-full ${profile?.status === "AVAILABLE" ? "bg-white animate-pulse" : "bg-gray-400"}`} />
                  {profile?.status === "AVAILABLE" ? "Statut : En Ligne" : "Statut : Hors Ligne"}
                </button>
              )}

              {/* Driver Profile Badge */}
              <div className="flex items-center gap-3 pl-2 border-l border-gray-200 dark:border-gray-800">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#E8181B] to-[#FF6B35] text-white flex items-center justify-center font-black text-sm shadow-md">
                  {user?.firstName ? user.firstName.substring(0, 1).toUpperCase() : "L"}
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-gray-900 dark:text-white leading-tight">
                    {user?.firstName} {user?.lastName}
                  </h3>
                  <span className="text-[11px] text-gray-400 font-medium">Livreur Indépendant</span>
                </div>
              </div>
            </div>
          </header>

          {/* Content Wrapper */}
          <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
            {/* Feedback Message */}
            {message && (
              <div
                className={`p-4 rounded-2xl text-sm font-semibold flex items-center justify-between shadow-sm transition-all ${
                  message.type === "success"
                    ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800"
                    : "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800"
                }`}
              >
                <span>{message.text}</span>
                <button onClick={() => setMessage(null)} className="font-bold ml-4 hover:opacity-75">
                  ✕
                </button>
              </div>
            )}

            {/* KYC Status Warning Banner */}
            {profile?.kycStatus !== "APPROVED" && (
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-6 rounded-3xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-md">
                    <Clock className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-amber-900 dark:text-amber-300">
                      {profile?.kycStatus === "PENDING" ? "Dossier KYC en cours de vérification" : "Dossier KYC Rejeté"}
                    </h2>
                    <p className="text-sm text-amber-700 dark:text-amber-400 mt-1">
                      {profile?.kycStatus === "PENDING"
                        ? "L'équipe d'administration ChopChop vérifie vos pièces d'identité. Vous pourrez passer en ligne et accepter des livraisons dès validation."
                        : `Raison du rejet : ${profile?.kycRejectionReason || "Documents non conformes"}. Vous pouvez soumettre de nouveaux documents ci-dessous.`}
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleTestApproveKYC}
                  disabled={actionLoading}
                  className="shrink-0 px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  ⚡ Activer mon compte (Mode Test)
                </button>
              </div>
            )}

            {/* TAB 1: DELIVERIES */}
            {activeTab === "deliveries" && (
              <div className="space-y-6">
                {/* Active Deliveries */}
                {profile?.deliveries?.filter((d: any) => d.status !== "DELIVERED" && d.status !== "CANCELLED").length > 0 && (
                  <div>
                    <h2 className="text-xl font-black text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-green-500 animate-ping" /> Course en cours
                    </h2>
                    <div className="space-y-4">
                      {profile.deliveries
                        .filter((d: any) => d.status !== "DELIVERED" && d.status !== "CANCELLED")
                        .map((delivery: any) => (
                          <div
                            key={delivery.id}
                            className="bg-white dark:bg-[#1A1A1A] p-6 rounded-3xl shadow-xl border-2 border-[#E8181B]"
                          >
                            <div className="flex justify-between items-start mb-4">
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-[#E8181B] font-bold text-xs rounded-full">
                                    Commande #{delivery.order?.orderNumber}
                                  </span>
                                  {delivery.order?.paymentMethod === 'CASH' ? (
                                    <span className="px-2.5 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 font-extrabold text-[11px] rounded-full border border-amber-300">
                                      💵 Encaisser : {Number(delivery.order?.totalAmount).toLocaleString('fr-FR')} FCFA
                                    </span>
                                  ) : (
                                    <span className="px-2.5 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 font-bold text-[11px] rounded-full">
                                      ✓ Déjà réglé en ligne
                                    </span>
                                  )}
                                </div>
                                <h3 className="text-xl font-black text-gray-900 dark:text-white mt-2">
                                  {delivery.order?.customerName}
                                </h3>
                              </div>
                              <div className="text-right">
                                <span className="text-2xl font-black text-[#E8181B]">
                                  {Number(delivery.deliveryFee).toLocaleString()} FCFA
                                </span>
                                <p className="text-xs text-gray-500">Gain de livraison</p>
                              </div>
                            </div>

                            <div className="bg-gray-50 dark:bg-[#111111] p-4 rounded-2xl mb-6 space-y-2.5 text-sm">
                              <p className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
                                <MapPin className="w-4 h-4 text-[#E8181B] shrink-0 mt-0.5" />
                                <span>
                                  <strong>Retrait (Restaurant) :</strong> {delivery.order?.restaurant?.name} — {delivery.order?.restaurant?.address}, {delivery.order?.restaurant?.city}
                                </span>
                              </p>
                              <p className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
                                <MapPin className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                                <span>
                                  <strong>Livraison chez :</strong> {delivery.order?.deliveryAddress || "Adresse non spécifiée"}
                                </span>
                              </p>
                              <p className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                                <Phone className="w-4 h-4 text-blue-500 shrink-0" />
                                <span>
                                  <strong>Contact Client :</strong> {delivery.order?.customer?.phone || delivery.order?.customerName || "Non renseigné"}
                                </span>
                              </p>
                            </div>

                            {/* Actions Carte & GPS */}
                            <div className="grid grid-cols-2 gap-2 mb-3">
                              <button
                                type="button"
                                onClick={() => setMapOrderId(delivery.orderId)}
                                className="py-2.5 px-3 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] hover:bg-gray-100 dark:hover:bg-[#252525] text-xs font-bold text-gray-800 dark:text-gray-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                              >
                                🗺️ Carte & Itinéraire
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSimulateGps(delivery.orderId)}
                                disabled={actionLoading}
                                className="py-2.5 px-3 rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/20 hover:bg-red-100 text-xs font-bold text-[#E8181B] dark:text-red-400 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                              >
                                📡 Émettre GPS (+200m)
                              </button>
                            </div>

                            <div className="flex flex-col gap-3">
                              {delivery.status === "ASSIGNED" && (
                                <button
                                  onClick={() => updateDeliveryStatus(delivery.orderId, "PICKED_UP")}
                                  disabled={actionLoading}
                                  className="w-full py-3.5 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-md hover:bg-blue-700 transition-colors cursor-pointer"
                                >
                                  1. Marquer comme Récupéré en cuisine
                                </button>
                              )}

                              {delivery.status === "PICKED_UP" && delivery.order?.paymentMethod === "CASH" && (() => {
                                const foodPrice = getFoodPrice(delivery.order);
                                const driverFee = Number(delivery.deliveryFee || 1000);
                                const restaurantDue = foodPrice;
                                const totalAmt = foodPrice + driverFee;
                                const restName = delivery.order?.restaurant?.name || "le restaurant";
                                const restPhone = delivery.order?.restaurant?.owner?.phone;

                                return (
                                  <div className="p-4 bg-amber-50 dark:bg-amber-950/25 border-2 border-amber-300 dark:border-amber-700/60 rounded-2xl space-y-3 w-full">
                                    <div className="flex items-center gap-2">
                                      <span className="text-xl">💵</span>
                                      <span className="text-xs font-black uppercase tracking-wider text-amber-900 dark:text-amber-300">
                                        Paiement Espèces — Détail & Restitution au Restaurant
                                      </span>
                                    </div>

                                    {/* Breakdown */}
                                    <div className="bg-white/90 dark:bg-black/40 rounded-xl p-3 border border-amber-200 dark:border-amber-900/40 space-y-1.5 text-xs">
                                      <div className="flex justify-between items-center text-gray-700 dark:text-gray-300">
                                        <span>Prix des mets commandés :</span>
                                        <strong className="text-gray-900 dark:text-white font-mono font-bold">
                                          {foodPrice.toLocaleString("fr-FR")} FCFA
                                        </strong>
                                      </div>
                                      <div className="flex justify-between items-center text-emerald-700 dark:text-emerald-400">
                                        <span>Frais de livraison (vos gains) :</span>
                                        <strong className="font-mono font-bold">
                                          +{driverFee.toLocaleString("fr-FR")} FCFA
                                        </strong>
                                      </div>
                                      <div className="border-t border-amber-200 dark:border-amber-800/40 pt-1.5 flex justify-between items-center text-gray-900 dark:text-white font-bold">
                                        <span>Total à encaisser auprès du client :</span>
                                        <strong className="font-mono font-black">
                                          {totalAmt.toLocaleString("fr-FR")} FCFA
                                        </strong>
                                      </div>
                                      <div className="border-t border-amber-200 dark:border-amber-800/40 pt-1.5 flex justify-between items-center text-amber-900 dark:text-amber-200 font-bold">
                                        <span>À restituer au restaurant (prix des mets) :</span>
                                        <strong className="text-sm font-mono text-[#E8181B] dark:text-red-400 font-black">
                                          {restaurantDue.toLocaleString("fr-FR")} FCFA
                                        </strong>
                                      </div>
                                    </div>

                                    <div className="text-[11px] text-amber-900 dark:text-amber-200 bg-amber-100/80 dark:bg-amber-900/30 p-2.5 rounded-xl flex items-start gap-2">
                                      <span className="font-bold text-base leading-none">⚠️</span>
                                      <div>
                                        <p className="font-bold mb-0.5">Restitution au restaurant :</p>
                                        <p>
                                          Vous devez restituer l&apos;intégralité du prix des mets (<strong>{restaurantDue.toLocaleString("fr-FR")} FCFA</strong>) à <strong>{restName}</strong>
                                          {restPhone && (
                                            <span> (Tél gérant : <a href={`tel:${restPhone}`} className="underline font-bold text-amber-950 dark:text-white">{restPhone}</a>)</span>
                                          )}. Les frais de livraison ({driverFee.toLocaleString("fr-FR")} FCFA) constituent votre rémunération de course.
                                        </p>
                                      </div>
                                    </div>

                                    <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
                                      <input
                                        type="checkbox"
                                        checked={!!cashReceivedOrders[delivery.orderId]}
                                        onChange={(e) =>
                                          setCashReceivedOrders({
                                            ...cashReceivedOrders,
                                            [delivery.orderId]: e.target.checked,
                                          })
                                        }
                                        className="w-5 h-5 mt-0.5 rounded text-green-600 focus:ring-green-500 cursor-pointer"
                                      />
                                      <span className="text-xs font-bold text-gray-900 dark:text-white leading-snug">
                                        ✓ J&apos;ai encaissé le total ({totalAmt.toLocaleString("fr-FR")} F) et je m&apos;engage à remettre {restaurantDue.toLocaleString("fr-FR")} F (prix des mets) à {restName}
                                      </span>
                                    </label>
                                  </div>
                                );
                              })()}

                              {delivery.status === "PICKED_UP" && (
                                <button
                                  onClick={() =>
                                    updateDeliveryStatus(
                                      delivery.orderId,
                                      "DELIVERED",
                                      delivery.order?.paymentMethod === "CASH"
                                    )
                                  }
                                  disabled={
                                    actionLoading ||
                                    (delivery.order?.paymentMethod === "CASH" &&
                                      !cashReceivedOrders[delivery.orderId])
                                  }
                                  className={`w-full py-3.5 text-white rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${
                                    delivery.order?.paymentMethod === "CASH" &&
                                    !cashReceivedOrders[delivery.orderId]
                                      ? "bg-gray-400 cursor-not-allowed opacity-75"
                                      : "bg-green-600 hover:bg-green-700"
                                  }`}
                                >
                                  {delivery.order?.paymentMethod === "CASH" ? (
                                    <>
                                      <span>💵</span>
                                      <span>
                                        {cashReceivedOrders[delivery.orderId]
                                          ? "Valider la livraison (Espèces encaissées)"
                                          : "Cochez l'encaissement ci-dessus pour valider"}
                                      </span>
                                    </>
                                  ) : (
                                    "2. Valider la Livraison au Client"
                                  )}
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* Available Pool Deliveries */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-black text-gray-900 dark:text-white">
                      Courses Disponibles ({availableDeliveries.length})
                    </h2>
                    <button
                      onClick={loadData}
                      className="text-xs text-gray-500 hover:text-gray-900 dark:hover:text-white flex items-center gap-1.5 font-bold"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Actualiser
                    </button>
                  </div>

                  {profile?.kycStatus !== "APPROVED" ? (
                    <div className="bg-amber-50 dark:bg-amber-950/20 border-2 border-amber-300 dark:border-amber-700/50 p-8 sm:p-10 rounded-3xl text-center shadow-sm">
                      <div className="text-5xl mb-4">🔒</div>
                      <h3 className="text-xl font-black text-amber-900 dark:text-amber-300">
                        Pool de livraisons verrouillé
                      </h3>
                      <p className="text-amber-800 dark:text-amber-400 text-sm max-w-lg mx-auto mt-2 mb-6 leading-relaxed">
                        Votre profil livreur est actuellement en attente d&apos;approbation (<strong>{profile?.kycStatus || "PENDING"}</strong>). 
                        Tant que votre KYC n&apos;est pas validé par l&apos;administration, vous ne pouvez pas voir ni accepter les livraisons.
                      </p>
                      <button
                        onClick={handleTestApproveKYC}
                        disabled={actionLoading}
                        className="px-6 py-3.5 bg-amber-600 hover:bg-amber-700 text-white rounded-2xl font-bold text-sm shadow-md transition-all inline-flex items-center gap-2 cursor-pointer hover:scale-105 active:scale-95"
                      >
                        ⚡ Valider mon KYC et passer en ligne (Mode Test)
                      </button>
                    </div>
                  ) : availableDeliveries.length === 0 ? (
                    <div className="bg-white dark:bg-[#1A1A1A] p-10 rounded-3xl text-center border border-gray-100 dark:border-[#2D2D2D] shadow-sm">
                      <div className="text-5xl mb-4">🏍️</div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">Aucune course disponible en ce moment</h3>
                      <p className="text-gray-500 text-sm mt-1 max-w-md mx-auto">
                        Toutes les livraisons ont été prises en charge ou aucune nouvelle commande livraison n&apos;est en attente.
                      </p>
                      <div className="mt-6 p-4 bg-gray-50 dark:bg-[#111111] rounded-2xl max-w-md mx-auto text-left text-xs text-gray-600 dark:text-gray-400 space-y-2 border border-gray-100 dark:border-[#2D2D2D]">
                        <p className="font-bold text-gray-900 dark:text-white">💡 Pour tester l&apos;arrivée d&apos;une course en direct :</p>
                        <p>1. Ouvrez le menu d&apos;un restaurant dans un autre onglet</p>
                        <p>2. Dans le panier, sélectionnez bien <strong>🛵 Livraison</strong> (et indiquez une adresse)</p>
                        <p>3. Choisissez <strong>💵 Espèces à la réception</strong> (ou payez 50 F en mode test)</p>
                        <p>4. La course s&apos;affichera immédiatement ici avec le bouton <strong>Accepter cette livraison</strong> !</p>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {availableDeliveries.map((order: any) => (
                        <div
                          key={order.id}
                          className="bg-white dark:bg-[#1A1A1A] p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] hover:shadow-md transition-shadow"
                        >
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <div className="flex items-center gap-2 mb-0.5">
                                <span className="font-bold text-xs text-gray-400">Commande #{order.orderNumber}</span>
                                {order.paymentMethod === 'CASH' ? (
                                  <span className="px-2 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 font-bold text-[10px] rounded-md flex items-center gap-1">
                                    💵 Espèces : {order.totalAmount?.toLocaleString()} F
                                  </span>
                                ) : (
                                  <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-bold text-[10px] rounded-md">
                                    ✓ Payé en ligne
                                  </span>
                                )}
                              </div>
                              <h3 className="font-black text-lg text-gray-900 dark:text-white">{order.restaurant?.name}</h3>
                            </div>
                            <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 font-bold text-sm rounded-full">
                              +1 000 FCFA
                            </span>
                          </div>

                          <div className="space-y-1.5 text-xs text-gray-500 mb-4">
                            <p className="flex items-start gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-[#E8181B] shrink-0 mt-0.5" />
                              <span><strong>Retrait :</strong> {order.restaurant?.address}, {order.restaurant?.city}</span>
                            </p>
                            <p className="flex items-start gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-green-500 shrink-0 mt-0.5" />
                              <span><strong>Destination :</strong> {order.deliveryAddress || "Adresse non spécifiée"}</span>
                            </p>
                          </div>

                          <button
                            onClick={() => acceptDelivery(order.id)}
                            disabled={actionLoading}
                            className="w-full py-3.5 bg-[#E8181B] text-white rounded-2xl font-bold text-sm shadow-md shadow-red-500/20 hover:bg-[#c81418] transition-all flex items-center justify-center gap-2"
                          >
                            Accepter cette livraison <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: WALLET */}
            {activeTab === "wallet" && (
              <div className="space-y-6">
                  {/* Balance Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Card 1: Balance Wallet */}
                    <div className="bg-gradient-to-br from-gray-900 to-black p-8 rounded-3xl text-white shadow-2xl relative overflow-hidden flex flex-col justify-between">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-white/60">Solde disponible Wallet</span>
                        <h2 className="text-4xl md:text-5xl font-black mt-2 mb-4">
                          {Number(wallet?.balance || 0).toLocaleString()} <span className="text-2xl text-[#E8181B]">FCFA</span>
                        </h2>
                        <p className="text-xs text-white/70">Vos gains nets de livraison accumulés, retirables par Mobile Money.</p>
                      </div>
                      <div className="flex flex-wrap gap-2 text-xs font-semibold mt-6">
                        <span className="bg-white/10 px-3 py-1.5 rounded-full border border-white/10">Devise : FCFA</span>
                        <span className="bg-emerald-500/20 text-emerald-400 px-3 py-1.5 rounded-full border border-emerald-500/30">Compte Actif</span>
                      </div>
                    </div>

                    {/* Card 2: Cash to remit to restaurants */}
                    <div className="bg-white dark:bg-[#1A1A1A] p-8 rounded-3xl shadow-sm border-2 border-amber-300 dark:border-amber-700/60 relative overflow-hidden flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                            Espèces encaissées (à restituer aux restaurants)
                          </span>
                          <span className="text-xl">🏪</span>
                        </div>
                        <h2 className="text-4xl md:text-5xl font-black mt-2 mb-2 text-amber-950 dark:text-amber-200 font-mono">
                          {totalCashToRemit.toLocaleString()} <span className="text-2xl text-amber-600">FCFA</span>
                        </h2>
                        <p className="text-xs text-amber-800 dark:text-amber-300">
                          Montant total en espèces collecté auprès des clients qui doit être remis aux restaurants pour le paiement des plats.
                        </p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-amber-200 dark:border-amber-800/40 text-xs font-medium text-gray-500 dark:text-gray-400">
                        {cashDeliveries.length} livraison{cashDeliveries.length > 1 ? "s" : ""} en espèces effectuée{cashDeliveries.length > 1 ? "s" : ""}
                      </div>
                    </div>
                  </div>

                  {/* Cash Remittance Breakdown List if any */}
                  {cashDeliveries.length > 0 && (
                    <div className="bg-white dark:bg-[#1A1A1A] p-6 rounded-3xl shadow-sm border border-amber-200 dark:border-amber-800/50 space-y-6">
                      {/* Pending Remittances */}
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="text-base font-black text-gray-900 dark:text-white flex items-center gap-2">
                            <span>💵</span> Espèces à restituer aux restaurants
                          </h3>
                          <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                            pendingCashDeliveries.length > 0
                              ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                              : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                          }`}>
                            {pendingCashDeliveries.length > 0 ? "Restitution en attente" : "Toutes les restitutions sont à jour ✓"}
                          </span>
                        </div>

                        {pendingCashDeliveries.length === 0 ? (
                          <p className="text-xs text-emerald-600 dark:text-emerald-400 py-2">
                            ✓ Vous n&apos;avez aucune dette d&apos;espèces en attente auprès des restaurants.
                          </p>
                        ) : (
                          <div className="divide-y divide-gray-100 dark:divide-[#2D2D2D]">
                            {pendingCashDeliveries.map((del: any) => {
                              const restDue = getFoodPrice(del.order);
                              const rest = del.order?.restaurant;
                              const restPhone = rest?.owner?.phone;

                              return (
                                <div key={del.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
                                  <div>
                                    <p className="font-bold text-gray-900 dark:text-white">
                                      {rest?.name || "Restaurant"} — <span className="text-xs font-mono font-medium text-gray-500">#{del.order?.orderNumber}</span>
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                      {rest?.address}, {rest?.city} {restPhone && `• Tél: ${restPhone}`}
                                    </p>
                                    <p className="text-[11px] text-gray-400 mt-0.5">
                                      Livrée le {new Date(del.deliveredTime || del.createdAt).toLocaleDateString("fr-FR")} à {new Date(del.deliveredTime || del.createdAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-3 self-end sm:self-center">
                                    <div className="text-right">
                                      <span className="text-xs text-gray-400 block">À rendre :</span>
                                      <span className="text-base font-black font-mono text-[#E8181B] dark:text-red-400">
                                        {restDue.toLocaleString("fr-FR")} FCFA
                                      </span>
                                    </div>
                                    {restPhone && (
                                      <a
                                        href={`tel:${restPhone}`}
                                        className="px-3 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-white/10 dark:hover:bg-white/20 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
                                        title="Appeler le gérant"
                                      >
                                        📞 Appeler
                                      </a>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Settled Remittances */}
                      {settledCashDeliveries.length > 0 && (
                        <div className="pt-4 border-t border-gray-100 dark:border-[#2D2D2D]">
                          <h4 className="text-xs font-black uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-1.5">
                            <span>✓</span> Historique des restitutions confirmées par les restaurants
                          </h4>
                          <div className="divide-y divide-gray-100 dark:divide-[#2D2D2D]">
                            {settledCashDeliveries.map((del: any) => {
                              const restDue = getFoodPrice(del.order);
                              const rest = del.order?.restaurant;

                              return (
                                <div key={del.id} className="py-2.5 flex items-center justify-between text-xs">
                                  <div>
                                    <span className="font-bold text-gray-900 dark:text-white">
                                      {rest?.name || "Restaurant"} — #{del.order?.orderNumber}
                                    </span>
                                    <span className="text-gray-400 ml-2">
                                      • Confirmé le {new Date(del.cashRemittedAt || del.updatedAt).toLocaleDateString("fr-FR")}
                                    </span>
                                  </div>
                                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                    ✓ {restDue.toLocaleString("fr-FR")} FCFA soldés
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                {/* Withdrawal Form */}
                <div className="bg-white dark:bg-[#1A1A1A] p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-[#2D2D2D]">
                  <h3 className="text-lg font-black text-gray-900 dark:text-white mb-4">Demander un retrait vers Mobile Money</h3>
                  <form onSubmit={handleWithdraw} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Montant (FCFA)</label>
                        <input
                          type="number"
                          required
                          min={500}
                          value={withdrawAmount}
                          onChange={(e) => setWithdrawAmount(e.target.value)}
                          placeholder="Ex: 5000"
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Méthode de retrait</label>
                        <select
                          value={withdrawMethod}
                          onChange={(e) => setWithdrawMethod(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm"
                        >
                          <option value="WAVE">Wave Senegal / Côte d&apos;Ivoire</option>
                          <option value="MTN_MONEY">MTN Mobile Money (Bénin / CI)</option>
                          <option value="MOOV_MONEY">Moov Money (Bénin / CI)</option>
                          <option value="CELTIIS_MONEY">Celtiis Cash (Bénin)</option>
                          <option value="ORANGE_MONEY">Orange Money</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">N° Téléphone Récepteur</label>
                        <input
                          type="tel"
                          required
                          value={withdrawPhone}
                          onChange={(e) => setWithdrawPhone(e.target.value)}
                          placeholder="+2250700000000"
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="px-6 py-3.5 bg-[#E8181B] text-white rounded-xl font-bold text-sm shadow-md shadow-red-500/20 hover:bg-[#c81418] transition-all"
                    >
                      Confirmer la demande de retrait
                    </button>
                  </form>
                </div>

                {/* Transactions History */}
                <div className="bg-white dark:bg-[#1A1A1A] p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-[#2D2D2D]">
                  <h3 className="text-lg font-black text-gray-900 dark:text-white mb-4">Historique des Transactions</h3>
                  {wallet?.transactions?.length === 0 ? (
                    <p className="text-gray-500 text-sm italic py-4">Aucune transaction enregistrée.</p>
                  ) : (
                    <div className="divide-y divide-gray-100 dark:divide-[#2D2D2D]">
                      {wallet?.transactions?.map((t: any) => (
                        <div key={t.id} className="py-3 flex justify-between items-center text-sm">
                          <div>
                            <p className="font-bold text-gray-900 dark:text-white">{t.description}</p>
                            <p className="text-xs text-gray-400">{new Date(t.createdAt).toLocaleDateString("fr-FR")}</p>
                          </div>
                          <span className={`font-black ${t.type === "WITHDRAWAL" ? "text-red-500" : "text-green-500"}`}>
                            {t.type === "WITHDRAWAL" ? "-" : "+"}{Number(t.amount).toLocaleString()} FCFA
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: PROFILE & KYC (EDITABLE) */}
            {activeTab === "profile" && (
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                {/* Header & Status Card */}
                <div className="bg-white dark:bg-[#1A1A1A] p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#E8181B] to-[#FF6B35] text-white flex items-center justify-center font-black text-xl shadow-lg shrink-0">
                      {profileForm.firstName ? profileForm.firstName.substring(0, 1).toUpperCase() : "L"}
                    </div>
                    <div>
                      <h2 className="text-2xl font-black text-gray-900 dark:text-white">
                        {profileForm.firstName} {profileForm.lastName}
                      </h2>
                      <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                        Livreur Partenaire ChopChop • Profil modifiable
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`px-4 py-2 rounded-2xl text-xs font-black uppercase tracking-wider ${
                        profile?.kycStatus === "APPROVED"
                          ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border border-green-200"
                          : profile?.kycStatus === "REJECTED"
                          ? "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-200"
                          : "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border border-amber-200"
                      }`}
                    >
                      KYC : {profile?.kycStatus === "APPROVED" ? "Approuvé ✅" : profile?.kycStatus === "REJECTED" ? "Rejeté ❌" : "En Vérification ⏳"}
                    </span>
                  </div>
                </div>

                {/* Section 1: Personal Details */}
                <div className="bg-white dark:bg-[#1A1A1A] p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] space-y-5">
                  <div className="flex items-center gap-2 text-base font-black text-gray-900 dark:text-white border-b border-gray-100 dark:border-[#2D2D2D] pb-3">
                    <User className="w-5 h-5 text-[#E8181B]" /> Informations Personnelles
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Prénom</label>
                      <input
                        type="text"
                        required
                        value={profileForm.firstName}
                        onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[#E8181B] focus:outline-none"
                        placeholder="Prénom"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Nom</label>
                      <input
                        type="text"
                        required
                        value={profileForm.lastName}
                        onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[#E8181B] focus:outline-none"
                        placeholder="Nom"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <PhoneInput
                      value={profileForm.phone}
                      onChange={(fullPhone) => setProfileForm({ ...profileForm, phone: fullPhone })}
                      label="Numéro de Téléphone"
                      required
                    />
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Adresse E-mail</label>
                      <input
                        type="email"
                        value={profileForm.email}
                        onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[#E8181B] focus:outline-none"
                        placeholder="jean.kouassi@example.com"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Transport & Vehicle Details */}
                <div className="bg-white dark:bg-[#1A1A1A] p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] space-y-5">
                  <div className="flex items-center gap-2 text-base font-black text-gray-900 dark:text-white border-b border-gray-100 dark:border-[#2D2D2D] pb-3">
                    <Bike className="w-5 h-5 text-[#E8181B]" /> Moyen de Transport & Véhicule
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Type de véhicule</label>
                      <select
                        value={profileForm.vehicleType}
                        onChange={(e) => setProfileForm({ ...profileForm, vehicleType: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[#E8181B] focus:outline-none"
                      >
                        <option value="MOTO">🏍️ Moto</option>
                        <option value="VELO">🚲 Vélo / Scooter</option>
                        <option value="VOITURE">🚗 Voiture</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Immatriculation du Véhicule</label>
                      <input
                        type="text"
                        value={profileForm.registrationNumber}
                        onChange={(e) => setProfileForm({ ...profileForm, registrationNumber: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[#E8181B] focus:outline-none"
                        placeholder="Ex: CI-1234-AB"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 3: KYC Documents Upload & View */}
                <div className="bg-white dark:bg-[#1A1A1A] p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] space-y-6">
                  <div className="flex items-center gap-2 text-base font-black text-gray-900 dark:text-white border-b border-gray-100 dark:border-[#2D2D2D] pb-3">
                    <ShieldCheck className="w-5 h-5 text-[#E8181B]" /> Documents Justificatifs KYC (Cloudflare R2)
                  </div>

                  {/* Document 1: Carte d'Identité / Passeport */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">
                        Carte Nationale d&apos;Identité (CNI) ou Passeport
                      </label>
                      {profile?.identityCardUrl && (
                        <a
                          href={profile.identityCardUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#E8181B] font-bold text-xs underline flex items-center gap-1 hover:opacity-80"
                        >
                          Consulter le document actuel <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>

                    {idCardFile ? (
                      <div className="relative p-3 rounded-2xl border-2 border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 flex items-center justify-between">
                        <div className="flex items-center gap-3 truncate">
                          {idCardPreview ? (
                            <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-emerald-300">
                              <Image src={idCardPreview} alt="Id Card Preview" fill className="object-cover" unoptimized />
                            </div>
                          ) : (
                            <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 flex items-center justify-center shrink-0">
                              <FileCheck className="w-6 h-6" />
                            </div>
                          )}
                          <div className="truncate text-left">
                            <p className="text-xs font-bold text-gray-900 dark:text-white truncate">{idCardFile.name}</p>
                            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                              {(idCardFile.size / (1024 * 1024)).toFixed(2)} MB • Nouveau fichier prêt
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => { setIdCardFile(null); setIdCardPreview(null); }}
                          className="p-1.5 rounded-full hover:bg-red-100 text-gray-400 hover:text-red-600 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 dark:border-[#2D2D2D] hover:border-[#E8181B] rounded-2xl p-5 cursor-pointer bg-gray-50 dark:bg-[#111111] hover:bg-red-50/20 transition-all text-center group">
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,application/pdf"
                          className="hidden"
                          onChange={(e) => handleIdCardChange(e.target.files?.[0])}
                        />
                        <UploadCloud className="w-7 h-7 text-gray-400 group-hover:text-[#E8181B] mb-1.5 transition-colors" />
                        <p className="text-xs font-bold text-gray-700 dark:text-gray-300">
                          {profile?.identityCardUrl ? "Remplacer la CNI / Passeport" : "Téléverser la CNI / Passeport"}
                        </p>
                        <span className="text-[11px] text-gray-400 mt-0.5">Formats acceptés : PNG, JPG, WebP, PDF (max 15 MB)</span>
                      </label>
                    )}
                  </div>

                  {/* Document 2: Permis de conduire */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">
                        Permis de Conduire (Optionnel)
                      </label>
                      {profile?.drivingLicenseUrl && (
                        <a
                          href={profile.drivingLicenseUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#E8181B] font-bold text-xs underline flex items-center gap-1 hover:opacity-80"
                        >
                          Consulter le permis actuel <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>

                    {licenseFile ? (
                      <div className="relative p-3 rounded-2xl border-2 border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 flex items-center justify-between">
                        <div className="flex items-center gap-3 truncate">
                          {licensePreview ? (
                            <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-emerald-300">
                              <Image src={licensePreview} alt="License Preview" fill className="object-cover" unoptimized />
                            </div>
                          ) : (
                            <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 flex items-center justify-center shrink-0">
                              <FileCheck className="w-6 h-6" />
                            </div>
                          )}
                          <div className="truncate text-left">
                            <p className="text-xs font-bold text-gray-900 dark:text-white truncate">{licenseFile.name}</p>
                            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                              {(licenseFile.size / (1024 * 1024)).toFixed(2)} MB • Nouveau fichier prêt
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => { setLicenseFile(null); setLicensePreview(null); }}
                          className="p-1.5 rounded-full hover:bg-red-100 text-gray-400 hover:text-red-600 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 dark:border-[#2D2D2D] hover:border-[#E8181B] rounded-2xl p-5 cursor-pointer bg-gray-50 dark:bg-[#111111] hover:bg-red-50/20 transition-all text-center group">
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,application/pdf"
                          className="hidden"
                          onChange={(e) => handleLicenseChange(e.target.files?.[0])}
                        />
                        <UploadCloud className="w-7 h-7 text-gray-400 group-hover:text-[#E8181B] mb-1.5 transition-colors" />
                        <p className="text-xs font-bold text-gray-700 dark:text-gray-300">
                          {profile?.drivingLicenseUrl ? "Remplacer le Permis de conduire" : "Téléverser le Permis de conduire"}
                        </p>
                        <span className="text-[11px] text-gray-400 mt-0.5">Formats acceptés : PNG, JPG, WebP, PDF (max 15 MB)</span>
                      </label>
                    )}
                  </div>
                </div>

                {/* Save Button */}
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saveProfileLoading}
                    className="px-8 py-4 bg-[#E8181B] text-white font-black text-base rounded-2xl shadow-xl shadow-red-500/20 hover:bg-[#c81418] transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {saveProfileLoading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Enregistrement en cours...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-5 h-5" />
                        <span>Enregistrer les modifications</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </main>
      </div>

      {mapOrderId && (
        <DeliveryTrackingModal
          orderId={mapOrderId}
          isOpen={!!mapOrderId}
          onClose={() => setMapOrderId(null)}
        />
      )}
    </ProtectedRoute>
  );
}
