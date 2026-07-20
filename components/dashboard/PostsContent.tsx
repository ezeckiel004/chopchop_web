"use client";

import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Share2, Globe, Camera, MessageCircle, FileText, CheckCircle, Image as ImageIcon } from 'lucide-react';
import { useAuthStore, API_URL } from "@/store/auth";
import SafeHtml from "@/components/ui/SafeHtml";
import dynamic from 'next/dynamic';
import 'react-quill-new/dist/quill.snow.css';

const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false });

type PostStatus = 'published' | 'draft';

type Post = {
  id: string;
  title: string;
  content: string;
  status: PostStatus;
  createdAt: string;
  imageUrl?: string;
};

export default function PostsContent() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newPost, setNewPost] = useState<Partial<Post>>({ status: 'draft' });
  const [showShareModal, setShowShareModal] = useState<string | null>(null);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const { accessToken } = useAuthStore();

  const fetchPosts = async () => {
    try {
      const res = await fetch(`${API_URL}/manager/posts`, { headers: { 'Authorization': `Bearer ${accessToken}` } });
      if (res.ok) setPosts(await res.json());
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    if (accessToken) fetchPosts();
  }, [accessToken]);

  const handleSave = async () => {
    if (newPost.title && newPost.content) {
      try {
        if (editingPostId) {
          await fetch(`${API_URL}/manager/posts/${editingPostId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${accessToken}` },
            body: JSON.stringify(newPost)
          });
        } else {
          await fetch(`${API_URL}/manager/posts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${accessToken}` },
            body: JSON.stringify(newPost)
          });
        }
        setIsAdding(false);
        setEditingPostId(null);
        setNewPost({ status: 'draft' });
        fetchPosts();
      } catch (e) { console.error(e); }
    }
  };

  const deletePost = async (id: string) => {
    try {
      await fetch(`${API_URL}/manager/posts/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      fetchPosts();
    } catch (e) { console.error(e); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Actualités & Posts</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Gérez les annonces visibles par vos clients</p>
        </div>
        <button
          onClick={() => {
            if (isAdding || editingPostId) {
              setIsAdding(false);
              setEditingPostId(null);
              setNewPost({ status: 'draft' });
            } else {
              setIsAdding(true);
              setEditingPostId(null);
              setNewPost({ status: 'draft' });
            }
          }}
          className={`flex items-center gap-2 ${isAdding ? 'bg-gray-500 hover:bg-gray-600' : 'bg-[#E8181B] hover:bg-red-700'} text-white px-4 py-2 rounded-xl transition-colors hover:scale-105 active:scale-95`}
        >
          <Plus size={20} className={isAdding ? 'rotate-45 transition-transform' : 'transition-transform'} />
          <span>{isAdding ? 'Annuler' : 'Nouvelle actualité'}</span>
        </button>
      </div>

      {isAdding && (
        <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-[#2D2D2D] animate-in fade-in slide-in-from-top-4">
          <div className="space-y-4">
            <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">{editingPostId ? 'Modifier l\'actualité' : 'Nouvelle actualité'}</h3>
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">Titre de l'actualité</label>
              <input
                type="text"
                placeholder="Ex: Nouveau burger à la carte !"
                value={newPost.title || ''}
                onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white focus:bg-white dark:bg-[#1A1A1A] focus:border-[#E8181B] focus:ring-4 focus:ring-[#E8181B]/10 transition-all outline-none"
              />
            </div>
            
            <div className="bg-white dark:bg-[#1A1A1A] rounded-xl overflow-hidden border border-gray-200 dark:border-[#2D2D2D]">
              <ReactQuill 
                theme="snow" 
                value={newPost.content || ''} 
                onChange={(val) => setNewPost({ ...newPost, content: val })}
                className="text-gray-900 dark:text-white h-48"
                placeholder="Contenu de votre message..."
              />
            </div>

            <div className="flex items-center gap-4 mt-12">
              <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-[#E8181B] transition-colors cursor-pointer">
                <ImageIcon size={18} />
                <span>{newPost.imageUrl ? 'Image ajoutée ✓' : 'Ajouter une image'}</span>
                <input 
                  type="file" 
                  accept="image/*"
                  className="hidden" 
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const fd = new FormData();
                      fd.append('file', file);
                      try {
                        const res = await fetch(`${API_URL}/upload`, { method: 'POST', body: fd }).then(r => r.json());
                        if (res.url) setNewPost({ ...newPost, imageUrl: res.url });
                      } catch (err) { console.error(err); }
                    }
                  }} 
                />
              </label>
              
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
                onClick={handleSave}
                disabled={!newPost.title || !newPost.content || newPost.content === '<p><br></p>'}
                className="px-6 py-2 bg-gray-900 dark:bg-white text-white dark:text-black rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {editingPostId ? 'Mettre à jour' : 'Enregistrer'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map((post) => (
          <div key={post.id} className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] overflow-hidden flex flex-col group hover:shadow-md transition-shadow">
            <div className="h-40 bg-gray-100 dark:bg-[#1A1A1A] flex items-center justify-center relative overflow-hidden">
              {post.imageUrl ? (
                <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover" />
              ) : (
                <ImageIcon size={40} className="text-gray-300 dark:text-gray-700" />
              )}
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
              <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">{new Date(post.createdAt).toLocaleDateString()}</div>
              <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-2 line-clamp-1">{post.title}</h3>
              <SafeHtml 
                html={post.content} 
                className="text-gray-600 dark:text-gray-300 text-sm line-clamp-3 mb-4 flex-1 prose prose-sm dark:prose-invert max-w-none" 
              />
              
              <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-[#2D2D2D] mt-auto">
                <div className="flex gap-1">
                  <button onClick={() => setShowShareModal(post.id)} className="p-2 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 rounded-lg transition-colors" title="Partager">
                    <Share2 size={16} />
                  </button>
                </div>
                <div className="flex gap-1">
                  <button 
                    onClick={() => {
                      setEditingPostId(post.id);
                      setIsAdding(true);
                      setNewPost({ title: post.title, content: post.content, status: post.status, imageUrl: post.imageUrl });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="p-2 text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                  >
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
