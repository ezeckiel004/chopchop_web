"use client";

import { useState } from 'react';
import { Plus, Edit2, Trash2, Share2, Globe, Camera, MessageCircle, FileText, CheckCircle, Image as ImageIcon } from 'lucide-react';

type PostStatus = 'published' | 'draft';

type Post = {
  id: string;
  title: string;
  content: string;
  status: PostStatus;
  date: string;
  image?: string;
};

export default function PostsContent() {
  const [posts, setPosts] = useState<Post[]>([
    { id: '1', title: 'Nouveau Burger Spécial !', content: 'Découvrez notre nouveau burger avec sauce secrète...', status: 'published', date: '2026-07-04' },
    { id: '2', title: 'Horaires d\'été', content: 'Nous serons ouverts jusqu\'à minuit pendant tout le mois de juillet.', status: 'draft', date: '2026-07-05' }
  ]);
  const [isAdding, setIsAdding] = useState(false);
  const [newPost, setNewPost] = useState<Partial<Post>>({ status: 'draft' });
  const [showShareModal, setShowShareModal] = useState<string | null>(null);

  const handleAdd = () => {
    if (newPost.title && newPost.content) {
      setPosts([{ 
        ...newPost, 
        id: Date.now().toString(),
        date: new Date().toISOString().split('T')[0]
      } as Post, ...posts]);
      setIsAdding(false);
      setNewPost({ status: 'draft' });
    }
  };

  const deletePost = (id: string) => {
    setPosts(posts.filter(p => p.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Actualités & Posts</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Gérez les annonces visibles par vos clients</p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 bg-[#E8181B] hover:bg-red-700 text-white px-4 py-2 rounded-xl transition-transform hover:scale-105 active:scale-95"
        >
          <Plus size={20} />
          <span>Nouvelle actualité</span>
        </button>
      </div>

      {isAdding && (
        <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-[#2D2D2D] animate-in fade-in slide-in-from-top-4">
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Titre de l'actualité"
              value={newPost.title || ''}
              onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
              className="w-full text-xl font-bold bg-transparent border-none text-gray-900 dark:text-white placeholder-gray-400 focus:ring-0 outline-none p-0"
            />
            
            <textarea
              placeholder="Contenu de votre message..."
              value={newPost.content || ''}
              onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
              className="w-full h-32 bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E8181B] focus:border-transparent outline-none resize-none transition-all"
            />

            <div className="flex items-center gap-4">
              <button className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-[#E8181B] transition-colors">
                <ImageIcon size={18} />
                <span>Ajouter une image</span>
              </button>
              
              <div className="flex-1" />
              
              <select
                value={newPost.status}
                onChange={(e) => setNewPost({ ...newPost, status: e.target.value as PostStatus })}
                className="bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] text-gray-900 dark:text-white text-sm rounded-lg focus:ring-[#E8181B] focus:border-[#E8181B] block p-2"
              >
                <option value="draft">Brouillon</option>
                <option value="published">Publié</option>
              </select>

              <button
                onClick={handleAdd}
                disabled={!newPost.title || !newPost.content}
                className="px-6 py-2 bg-gray-900 dark:bg-white text-white dark:text-black rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map((post) => (
          <div key={post.id} className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] overflow-hidden flex flex-col group hover:shadow-md transition-shadow">
            <div className="h-40 bg-gray-100 dark:bg-[#1A1A1A] flex items-center justify-center relative">
              <ImageIcon size={40} className="text-gray-300 dark:text-gray-700" />
              <div className="absolute top-3 left-3 flex gap-2">
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${
                  post.status === 'published' 
                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                    : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                }`}>
                  {post.status === 'published' ? <CheckCircle size={12} /> : <FileText size={12} />}
                  {post.status === 'published' ? 'Publié' : 'Brouillon'}
                </span>
              </div>
            </div>
            
            <div className="p-5 flex-1 flex flex-col">
              <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">{post.date}</div>
              <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-2 line-clamp-1">{post.title}</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-3 mb-4 flex-1">
                {post.content}
              </p>
              
              <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-[#2D2D2D] mt-auto">
                <div className="flex gap-1">
                  <button onClick={() => setShowShareModal(post.id)} className="p-2 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 rounded-lg transition-colors" title="Partager">
                    <Share2 size={16} />
                  </button>
                </div>
                <div className="flex gap-1">
                  <button className="p-2 text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => deletePost(post.id)} className="p-2 text-gray-400 hover:text-[#E8181B] hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showShareModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95">
            <div className="p-4 border-b border-gray-100 dark:border-[#2D2D2D] flex justify-between items-center">
              <h3 className="font-bold text-lg dark:text-white">Partager</h3>
              <button onClick={() => setShowShareModal(null)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">&times;</button>
            </div>
            <div className="p-6 grid grid-cols-3 gap-4">
              <button className="flex flex-col items-center gap-2 group" onClick={() => alert('Export vers WhatsApp simulé')}>
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <MessageCircle size={24} />
                </div>
                <span className="text-xs font-medium dark:text-gray-300">WhatsApp</span>
              </button>
              <button className="flex flex-col items-center gap-2 group" onClick={() => alert('Export vers Facebook simulé')}>
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Globe size={24} />
                </div>
                <span className="text-xs font-medium dark:text-gray-300">Facebook</span>
              </button>
              <button className="flex flex-col items-center gap-2 group" onClick={() => alert('Export vers Instagram simulé')}>
                <div className="w-12 h-12 bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Camera size={24} />
                </div>
                <span className="text-xs font-medium dark:text-gray-300">Instagram</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
