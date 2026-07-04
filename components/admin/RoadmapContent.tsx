"use client";

import React, { useState } from 'react';

const InitialRoadmap = [
  { id: 1, title: 'Intégration Wave Sénégal', status: 'En cours', date: 'Q3 2026', type: 'Feature' },
  { id: 2, title: 'Dashboard Multi-restaurants v2', status: 'Terminé', date: 'Juin 2026', type: 'Update' },
  { id: 3, title: 'IA Recommandation Plats', status: 'Planifié', date: 'Q4 2026', type: 'Feature' },
  { id: 4, title: 'Nouveau thème "Épicurien"', status: 'Terminé', date: 'Mai 2026', type: 'Design' },
];

export default function RoadmapContent() {
  const [items, setItems] = useState(InitialRoadmap);

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Terminé': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'En cours': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case 'Planifié': return 'bg-gray-100 text-gray-700 dark:bg-[#1A1A1A] dark:text-gray-300';
      default: return 'bg-gray-100 text-gray-700 dark:bg-[#1A1A1A] dark:text-gray-300';
    }
  };

  const handleAddItem = () => {
    const newItem = {
      id: Date.now(),
      title: 'Nouvelle Fonctionnalité (Brouillon)',
      status: 'Planifié',
      date: 'À définir',
      type: 'Feature'
    };
    setItems([newItem, ...items]);
  };

  const handlePublishChangelog = () => {
    alert('Changelog publié et envoyé aux restaurants !');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Roadmap & Changelog</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Suivi des développements et nouveautés plateforme</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handlePublishChangelog}
            className="px-4 py-2 bg-white dark:bg-[#1A1A1A] text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-[#2D2D2D] rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            Publier Changelog
          </button>
          <button 
            onClick={handleAddItem}
            className="px-4 py-2 bg-[#E8181B] text-white rounded-lg font-medium hover:bg-[#c81418] transition-colors"
          >
            + Ajouter
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-[#1A1A1A] rounded-xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-6">
        <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 dark:before:via-gray-700 before:to-transparent">
          
          {items.map((item, index) => (
            <div key={item.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
              <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white dark:border-[#1A1A1A] bg-gray-200 dark:bg-[#2D2D2D] shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
              </div>
              
              <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#1A1A1A]/50">
                <div className="flex items-center justify-between mb-2">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(item.status)}`}>
                    {item.status}
                  </span>
                  <span className="text-xs font-semibold text-[#E8181B]">{item.date}</span>
                </div>
                <h4 className="text-base font-bold text-gray-900 dark:text-white mb-1">{item.title}</h4>
                <p className="text-sm text-gray-500 dark:text-gray-400">Type: {item.type}</p>
                <div className="mt-3 flex justify-end gap-2">
                  <button className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">Modifier</button>
                  <button 
                    onClick={() => setItems(items.filter(i => i.id !== item.id))}
                    className="text-xs text-red-500 hover:text-red-700 transition-colors"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            </div>
          ))}

        </div>
      </div>
    </div>
  );
}
