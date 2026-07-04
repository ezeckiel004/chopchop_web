"use client";

import React, { useState } from 'react';

const ActiveLanguages = [
  { id: 'fr', name: 'Français', active: true },
  { id: 'en', name: 'Anglais', active: true },
  { id: 'pt', name: 'Portugais', active: false },
  { id: 'ar', name: 'Arabe', active: false },
];

const ActiveCountries = [
  { id: 'ci', name: 'Côte d\'Ivoire', currency: 'FCFA (XOF)', active: true },
  { id: 'sn', name: 'Sénégal', currency: 'FCFA (XOF)', active: true },
  { id: 'cm', name: 'Cameroun', currency: 'FCFA (XAF)', active: false },
  { id: 'ma', name: 'Maroc', currency: 'MAD', active: false },
];

export default function ParametresAdminContent() {
  const [languages, setLanguages] = useState(ActiveLanguages);
  const [countries, setCountries] = useState(ActiveCountries);
  const [brandName, setBrandName] = useState('ChopChop Platform');

  const toggleLanguage = (id: string) => {
    setLanguages(languages.map(l => l.id === id ? { ...l, active: !l.active } : l));
  };

  const toggleCountry = (id: string) => {
    setCountries(countries.map(c => c.id === id ? { ...c, active: !c.active } : c));
  };

  const handleSave = () => {
    alert('Paramètres globaux enregistrés.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Paramètres Globaux</h2>
        <button 
          onClick={handleSave}
          className="px-4 py-2 bg-[#E8181B] text-white rounded-lg font-medium hover:bg-[#c81418] transition-colors"
        >
          Enregistrer les modifications
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* General Settings */}
        <div className="bg-white dark:bg-[#1A1A1A] rounded-xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Marque & Mentions</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nom de la plateforme</label>
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#111111] text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#E8181B]/50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Lien des Mentions Légales (Global)</label>
              <input
                type="text"
                defaultValue="https://chopchop.africa/legal"
                className="w-full px-4 py-2 border border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#111111] text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#E8181B]/50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Thèmes de restaurant autorisés</label>
              <div className="flex flex-wrap gap-2 mt-2">
                <span className="px-3 py-1 bg-gray-100 dark:bg-[#1A1A1A] text-sm rounded-full border border-gray-200 dark:border-[#2D2D2D]">Classique Clair</span>
                <span className="px-3 py-1 bg-gray-100 dark:bg-[#1A1A1A] text-sm rounded-full border border-gray-200 dark:border-[#2D2D2D]">Moderne Sombre</span>
                <span className="px-3 py-1 bg-[#E8181B]/10 text-[#E8181B] text-sm rounded-full border border-[#E8181B]/30">+ Ajouter</span>
              </div>
            </div>
          </div>
        </div>

        {/* Localisation */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Pays et Devises Actifs</h3>
            <div className="space-y-3">
              {countries.map(country => (
                <div key={country.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#1A1A1A]/50 rounded-lg">
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white">{country.name}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">{country.currency}</div>
                  </div>
                  <button
                    onClick={() => toggleCountry(country.id)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${country.active ? 'bg-[#E8181B]' : 'bg-gray-300 dark:bg-gray-600'}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${country.active ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-[#1A1A1A] rounded-xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Langues de l'interface</h3>
            <div className="space-y-3">
              {languages.map(lang => (
                <div key={lang.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#1A1A1A]/50 rounded-lg">
                  <div className="font-medium text-gray-900 dark:text-white">{lang.name}</div>
                  <button
                    onClick={() => toggleLanguage(lang.id)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${lang.active ? 'bg-[#E8181B]' : 'bg-gray-300 dark:bg-gray-600'}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${lang.active ? 'translate-x-6' : 'translate-x-1'}`} />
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
