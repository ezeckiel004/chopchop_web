"use client";

import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, CheckCircle, Search, HelpCircle } from "lucide-react";
import { API_URL, useAuthStore } from "@/store/auth";

export default function FaqContent() {
  const [faqs, setFaqs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { accessToken } = useAuthStore();
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const [newFaq, setNewFaq] = useState({ question: "", answer: "", displayOrder: 0 });

  useEffect(() => {
    fetchFaqs();
  }, []);

  const fetchFaqs = () => {
    fetch(`${API_URL}/manager/faqs`, {
      headers: { Authorization: `Bearer ${accessToken}` }
    })
    .then(res => res.json())
    .then(data => {
      setFaqs(data);
      setLoading(false);
    });
  };

  const handleSave = () => {
    const method = editId ? "PUT" : "POST";
    const url = editId ? `${API_URL}/manager/faqs/${editId}` : `${API_URL}/manager/faqs`;

    fetch(url, {
      method,
      headers: { 
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`
      },
      body: JSON.stringify({ ...newFaq, displayOrder: Number(newFaq.displayOrder) })
    })
    .then(res => res.json())
    .then(() => {
      fetchFaqs();
      setShowModal(false);
    });
  };

  const handleDelete = (id: string) => {
    if(confirm("Supprimer cette question ?")) {
      fetch(`${API_URL}/manager/faqs/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${accessToken}` }
      }).then(() => fetchFaqs());
    }
  };

  return (
    <div className="p-4 sm:p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <HelpCircle className="text-[#E8181B]" /> Foire Aux Questions (FAQ)
          </h1>
          <p className="text-gray-500">Gérez les questions fréquentes pour la page de votre restaurant.</p>
        </div>
        <button 
          onClick={() => { setEditId(null); setNewFaq({ question: "", answer: "", displayOrder: 0 }); setShowModal(true); }}
          className="btn-primary"
        >
          <Plus className="w-5 h-5 mr-2" /> Ajouter
        </button>
      </div>

      <div className="grid gap-4">
        {faqs.map(faq => (
          <div key={faq.id} className="bg-white dark:bg-[#1A1A1A] p-6 rounded-2xl border border-gray-200 dark:border-[#2D2D2D] flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">{faq.question}</h3>
              <p className="text-gray-500 dark:text-gray-400">{faq.answer}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-gray-100 dark:bg-black rounded-full text-sm font-semibold">Ordre: {faq.displayOrder}</span>
              <button 
                onClick={() => { setEditId(faq.id); setNewFaq({ question: faq.question, answer: faq.answer, displayOrder: faq.displayOrder }); setShowModal(true); }}
                className="p-2 hover:bg-gray-100 dark:hover:bg-[#2D2D2D] rounded-lg transition-colors text-blue-500"
              >
                <Edit2 className="w-5 h-5" />
              </button>
              <button 
                onClick={() => handleDelete(faq.id)}
                className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors text-[#E8181B]"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
        {faqs.length === 0 && !loading && (
          <div className="text-center py-12 text-gray-500">Aucune question ajoutée.</div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl w-full max-w-lg p-6">
            <h2 className="text-xl font-bold mb-4">{editId ? "Modifier la question" : "Nouvelle question"}</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Question</label>
                <input 
                  type="text" 
                  value={newFaq.question} 
                  onChange={e => setNewFaq({...newFaq, question: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-4 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Réponse</label>
                <textarea 
                  rows={4}
                  value={newFaq.answer} 
                  onChange={e => setNewFaq({...newFaq, answer: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-4 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Ordre d'affichage</label>
                <input 
                  type="number" 
                  value={newFaq.displayOrder} 
                  onChange={e => setNewFaq({...newFaq, displayOrder: Number(e.target.value)})}
                  className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-4 py-2"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button 
                onClick={handleSave}
                className="btn-primary flex-1 justify-center"
              >
                Enregistrer
              </button>
              <button 
                onClick={() => setShowModal(false)}
                className="px-6 py-2 rounded-xl font-semibold border border-gray-200 dark:border-[#2D2D2D] hover:bg-gray-50 dark:hover:bg-[#2D2D2D] transition-colors"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
