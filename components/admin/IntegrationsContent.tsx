"use client";

import React, { useState } from 'react';

const MobileMoneyProviders = [
  { id: 1, name: 'MTN MoMo', country: 'Côte d\'Ivoire', active: true },
  { id: 2, name: 'Orange Money', country: 'Sénégal', active: true },
  { id: 3, name: 'Wave', country: 'Sénégal', active: false },
  { id: 4, name: 'Moov Money', country: 'Bénin', active: true },
  { id: 5, name: 'Airtel Money', country: 'Gabon', active: false },
];

const FeatureFlags = [
  { id: 1, name: 'Nouveau Dashboard', country: 'Tous', active: true },
  { id: 2, name: 'IA Recommandation', country: 'Côte d\'Ivoire', active: false },
  { id: 3, name: 'Programme Fidélité v2', country: 'Sénégal', active: true },
];

export default function IntegrationsContent() {
  const [providers, setProviders] = useState(MobileMoneyProviders);
  const [flags, setFlags] = useState(FeatureFlags);
  const [whatsappKey, setWhatsappKey] = useState('WA-LIVE-XXXXXXXXXXXXXXXX');
  const [smsGateway, setSmsGateway] = useState('Twilio');

  const toggleProvider = (id: number) => {
    setProviders(providers.map(p => p.id === id ? { ...p, active: !p.active } : p));
  };

  const toggleFlag = (id: number) => {
    setFlags(flags.map(f => f.id === id ? { ...f, active: !f.active } : f));
  };

  const handleSaveApi = () => {
    alert('Clés API sauvegardées avec succès !');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Intégrations & Fonctionnalités</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mobile Money */}
        <div className="bg-white dark:bg-[#1A1A1A] rounded-xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Opérateurs Mobile Money par pays</h3>
          <div className="space-y-4">
            {providers.map(provider => (
              <div key={provider.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#1A1A1A]/50 rounded-lg">
                <div>
                  <div className="font-semibold text-gray-900 dark:text-white">{provider.name}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">{provider.country}</div>
                </div>
                <button
                  onClick={() => toggleProvider(provider.id)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${provider.active ? 'bg-[#E8181B]' : 'bg-gray-300 dark:bg-gray-600'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${provider.active ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
            ))}
          </div>
          <button className="mt-4 w-full py-2 bg-gray-100 dark:bg-[#1A1A1A] text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
            + Ajouter un opérateur
          </button>
        </div>

        <div className="space-y-6">
          {/* API WhatsApp & SMS */}
          <div className="bg-white dark:bg-[#1A1A1A] rounded-xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Passerelles Communication</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">API WhatsApp Business</label>
                <input
                  type="text"
                  value={whatsappKey}
                  onChange={(e) => setWhatsappKey(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#111111] text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#E8181B]/50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Passerelle SMS Active</label>
                <select
                  value={smsGateway}
                  onChange={(e) => setSmsGateway(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#111111] text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#E8181B]/50"
                >
                  <option value="Twilio">Twilio</option>
                  <option value="MessageBird">MessageBird</option>
                  <option value="Hubtel">Hubtel</option>
                </select>
              </div>
              <button onClick={handleSaveApi} className="w-full py-2 bg-[#E8181B] text-white rounded-lg font-medium hover:bg-[#c81418] transition-colors">
                Enregistrer les clés
              </button>
            </div>
          </div>

          {/* Feature Flags */}
          <div className="bg-white dark:bg-[#1A1A1A] rounded-xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Feature Flags (Bêta test)</h3>
            <div className="space-y-4">
              {flags.map(flag => (
                <div key={flag.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#1A1A1A]/50 rounded-lg">
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white">{flag.name}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Zone : {flag.country}</div>
                  </div>
                  <button
                    onClick={() => toggleFlag(flag.id)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${flag.active ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${flag.active ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
