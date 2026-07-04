"use client";

import React, { useState } from 'react';

const AuditLogsData = [
  { id: 1, action: 'Connexion Super Admin', user: 'Kantchi', ip: '192.168.1.1', time: 'Il y a 5 min', status: 'success' },
  { id: 2, action: 'Export base de données', user: 'Kantchi', ip: '192.168.1.1', time: 'Il y a 2 h', status: 'success' },
  { id: 3, action: 'Suspension Restaurant', user: 'Kantchi', ip: '192.168.1.1', time: 'Hier à 14:30', status: 'success' },
  { id: 4, action: 'Tentative connexion échouée', user: 'Inconnu', ip: '10.0.0.5', time: 'Hier à 10:15', status: 'warning' },
];

export default function SecuriteContent() {
  const [logs, setLogs] = useState(AuditLogsData);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [backupStatus, setBackupStatus] = useState('Toutes les sauvegardes sont à jour.');

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      alert('Statut système rafraîchi.');
    }, 1000);
  };

  const handleBackupNow = () => {
    setBackupStatus('Sauvegarde en cours...');
    setTimeout(() => {
      setBackupStatus('Sauvegarde terminée avec succès il y a quelques secondes.');
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Sécurité & Système</h2>
        <button 
          onClick={handleRefresh}
          className="px-4 py-2 bg-gray-100 dark:bg-[#1A1A1A] text-gray-700 dark:text-gray-200 rounded-lg font-medium hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex items-center gap-2"
        >
          <svg className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
          Rafraîchir
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Monitoring */}
        <div className="bg-white dark:bg-[#1A1A1A] rounded-xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Disponibilité (Uptime)</h3>
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full border-4 border-green-500 flex items-center justify-center">
              <span className="text-xl font-bold text-green-500">99.9%</span>
            </div>
            <div>
              <p className="text-gray-900 dark:text-white font-semibold">Tous les services sont opérationnels</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Dernier incident : il y a 45 jours</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600 dark:text-gray-400">API Principale</span>
              <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-green-500"></span> En ligne (42ms)</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600 dark:text-gray-400">Base de données</span>
              <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-green-500"></span> En ligne (15ms)</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600 dark:text-gray-400">Service Redis</span>
              <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-green-500"></span> En ligne (8ms)</span>
            </div>
          </div>
        </div>

        {/* Backups */}
        <div className="bg-white dark:bg-[#1A1A1A] rounded-xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Sauvegardes automatiques</h3>
          <div className="p-4 bg-gray-50 dark:bg-[#1A1A1A]/50 rounded-lg mb-4">
            <div className="flex items-center gap-3 mb-2">
              <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"></path></svg>
              <span className="font-semibold text-gray-900 dark:text-white">Base de données principale</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">{backupStatus}</p>
            <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">Fréquence: Toutes les 6 heures</p>
          </div>
          <button 
            onClick={handleBackupNow}
            className="w-full py-2 bg-[#E8181B] text-white rounded-lg font-medium hover:bg-[#c81418] transition-colors"
          >
            Lancer une sauvegarde manuelle
          </button>
        </div>
      </div>

      {/* Audit Logs */}
      <div className="bg-white dark:bg-[#1A1A1A] rounded-xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-[#2D2D2D] flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Journal d'audit (Dernières actions)</h3>
          <button className="text-sm text-[#E8181B] font-medium hover:underline">Voir tout</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-[#1A1A1A]/50 text-gray-500 dark:text-gray-400 text-sm">
                <th className="p-4 font-medium">Action</th>
                <th className="p-4 font-medium">Utilisateur</th>
                <th className="p-4 font-medium">Adresse IP</th>
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {logs.map((log) => (
                <tr key={log.id} className="text-sm text-gray-700 dark:text-gray-300">
                  <td className="p-4 font-medium text-gray-900 dark:text-white">{log.action}</td>
                  <td className="p-4">{log.user}</td>
                  <td className="p-4 font-mono text-xs">{log.ip}</td>
                  <td className="p-4 text-gray-500 dark:text-gray-400">{log.time}</td>
                  <td className="p-4">
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                      log.status === 'success' 
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                        : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                    }`}>
                      {log.status === 'success' ? 'Succès' : 'Avertissement'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
