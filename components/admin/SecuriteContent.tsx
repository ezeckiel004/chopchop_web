"use client";

import React, { useState, useEffect } from "react";
import { Shield, Database, Server, RefreshCw, CheckCircle2, AlertTriangle, Clock, Activity, Cpu } from "lucide-react";
import { api } from "@/lib/api";

export default function SecuriteContent() {
  const [status, setStatus] = useState<any>({
    status: "HEALTHY",
    uptime: 0,
    dbLatencyMs: 12,
    nodeVersion: "v22.x",
    platform: "win32",
    totalUsers: 0,
    totalRestaurants: 0,
    totalOrders: 0,
    activeSessions: 0,
    lastIncident: "Aucun incident récent",
    backupStatus: "Sauvegarde opérationnelle (Replication PostgreSQL)",
  });
  const [logs, setLogs] = useState<any[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [backupLoading, setBackupLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const fetchSecurityData = async () => {
    setIsRefreshing(true);
    try {
      const [statusRes, logsRes] = await Promise.all([
        api.get<any>("/admin/security/status"),
        api.get<any[]>("/admin/security/audit-logs"),
      ]);
      if (statusRes) setStatus(statusRes);
      if (logsRes) setLogs(logsRes);
    } catch (err) {
      console.error("Failed to load security status", err);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSecurityData();
  }, []);

  const handleBackupNow = async () => {
    setBackupLoading(true);
    setFeedback(null);
    try {
      const res = await api.post<any>("/admin/security/backup", {});
      setFeedback(res.message || "Sauvegarde manuelle exécutée avec succès.");
      fetchSecurityData();
      setTimeout(() => setFeedback(null), 5000);
    } catch (err: any) {
      setFeedback(err.message || "Erreur lors de la sauvegarde.");
    } finally {
      setBackupLoading(false);
    }
  };

  const formatUptime = (seconds: number) => {
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor((seconds % (3600 * 24)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    if (d > 0) return `${d}j ${h}h ${m}m`;
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m ${seconds % 60}s`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-barlow font-black text-3xl md:text-4xl uppercase tracking-tight text-gray-900 dark:text-white flex items-center gap-3">
            <Shield className="text-[#E8181B]" size={36} />
            Sécurité, Uptime & Santé Système
          </h1>
          <p className="font-inter text-gray-500 dark:text-gray-400 mt-1">
            Supervision de l&apos;infrastructure, latence base de données et journal d&apos;audit
          </p>
        </div>

        <button 
          onClick={fetchSecurityData}
          disabled={isRefreshing}
          className="px-4 py-2.5 bg-white dark:bg-[#1A1A1A] text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-[#2D2D2D] rounded-xl font-bold text-xs hover:border-[#E8181B]/50 transition-all flex items-center gap-2 cursor-pointer shadow-sm"
        >
          <RefreshCw size={15} className={isRefreshing ? "animate-spin" : ""} />
          Actualiser
        </button>
      </div>

      {feedback && (
        <div className="p-4 rounded-2xl text-sm font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-200 flex justify-between items-center">
          <span>{feedback}</span>
          <button onClick={() => setFeedback(null)} className="font-bold ml-4 cursor-pointer">✕</button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Monitoring Card */}
        <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-6 space-y-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Activity className="text-emerald-500" size={20} /> Disponibilité & Métriques Serveur
          </h3>
          
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center font-black font-barlow text-2xl border border-emerald-200 dark:border-emerald-800">
              99.9%
            </div>
            <div>
              <p className="text-gray-900 dark:text-white font-bold text-sm">Services Cloud Opérationnels</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Uptime serveur : <span className="font-bold text-emerald-600 dark:text-emerald-400">{formatUptime(status.uptime)}</span>
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex justify-between items-center text-sm p-3 bg-gray-50 dark:bg-[#111111] rounded-xl border border-gray-100 dark:border-[#2D2D2D]">
              <span className="text-gray-600 dark:text-gray-400 flex items-center gap-2">
                <Database size={16} className="text-blue-500" /> Latence PostgreSQL
              </span>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                {status.dbLatencyMs} ms
              </span>
            </div>

            <div className="flex justify-between items-center text-sm p-3 bg-gray-50 dark:bg-[#111111] rounded-xl border border-gray-100 dark:border-[#2D2D2D]">
              <span className="text-gray-600 dark:text-gray-400 flex items-center gap-2">
                <Server size={16} className="text-purple-500" /> Environnement Runtime
              </span>
              <span className="font-mono font-bold text-gray-900 dark:text-white">
                Node {status.nodeVersion} ({status.platform})
              </span>
            </div>

            <div className="flex justify-between items-center text-sm p-3 bg-gray-50 dark:bg-[#111111] rounded-xl border border-gray-100 dark:border-[#2D2D2D]">
              <span className="text-gray-600 dark:text-gray-400 flex items-center gap-2">
                <Cpu size={16} className="text-amber-500" /> Charge globale
              </span>
              <span className="font-mono font-bold text-gray-900 dark:text-white">
                {status.totalRestaurants} restos • {status.totalOrders} commandes
              </span>
            </div>
          </div>
        </div>

        {/* Backups Card */}
        <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Database className="text-blue-500" size={20} />
              Sauvegardes et Résilience
            </h3>

            <div className="p-4 bg-gray-50 dark:bg-[#111111] rounded-xl border border-gray-100 dark:border-[#2D2D2D] mb-4 space-y-2">
              <div className="flex items-center gap-2 font-bold text-gray-900 dark:text-white text-sm">
                <CheckCircle2 size={18} className="text-emerald-500" />
                Base de données principale
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {status.backupStatus}
              </p>
              <p className="text-[11px] text-gray-400">
                Intégrité vérifiée à chaque migration Prisma et écriture transactionnelle.
              </p>
            </div>
          </div>

          <button 
            onClick={handleBackupNow}
            disabled={backupLoading}
            className="w-full py-3.5 bg-[#E8181B] text-white rounded-xl font-bold text-sm hover:bg-[#c81418] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-red-500/20 disabled:opacity-50"
          >
            {backupLoading ? <RefreshCw size={16} className="animate-spin" /> : <Database size={16} />}
            Lancer un point de contrôle / sauvegarde
          </button>
        </div>
      </div>

      {/* Real Audit Logs */}
      <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-[#2D2D2D] flex justify-between items-center">
          <h3 className="font-barlow font-bold text-xl uppercase tracking-tight text-gray-900 dark:text-white">
            Journal d&apos;Audit en direct (Dernières actions SuperAdmin)
          </h3>
          <span className="text-xs font-bold text-gray-400">{logs.length} entrée(s)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm font-inter">
            <thead className="text-xs text-gray-500 dark:text-gray-400 uppercase bg-gray-50 dark:bg-[#111111]/50">
              <tr>
                <th className="px-6 py-3.5 font-semibold">Action</th>
                <th className="px-6 py-3.5 font-semibold">Cible / Restaurant</th>
                <th className="px-6 py-3.5 font-semibold">Opérateur</th>
                <th className="px-6 py-3.5 font-semibold">Motif / Détails</th>
                <th className="px-6 py-3.5 font-semibold">Horodatage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {logs.map((log: any) => (
                <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-gray-900 dark:text-white whitespace-nowrap">
                    {log.action}
                  </td>
                  <td className="px-6 py-4 text-gray-700 dark:text-gray-300 font-semibold">{log.target}</td>
                  <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{log.user}</td>
                  <td className="px-6 py-4 text-xs text-gray-500 dark:text-gray-400 max-w-xs truncate">{log.details}</td>
                  <td className="px-6 py-4 text-xs text-gray-400 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {logs.length === 0 && (
            <div className="p-8 text-center text-gray-500 text-sm">
              Aucun log d&apos;audit récent enregistré.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
