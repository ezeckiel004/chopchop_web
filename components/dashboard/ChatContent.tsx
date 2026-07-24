"use client";

import { useState, useEffect, useRef } from "react";
import { MessageCircle, Send, X, CheckCircle } from "lucide-react";
import { api } from "@/lib/api";

interface ChatSession {
  id: string;
  clientName: string;
  clientEmail: string | null;
  status: string;
  lastMessageAt: string;
  createdAt: string;
  messages: { content: string; sender: string }[];
  _count: { messages: number };
}

interface Message {
  id: string;
  sender: "CLIENT" | "MANAGER";
  content: string;
  createdAt: string;
}

export default function ChatContent() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const fetchSessions = async () => {
    try {
      const data = await api.get<ChatSession[]>("/manager/chat/sessions");
      setSessions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
    const interval = setInterval(fetchSessions, 10000);
    return () => clearInterval(interval);
  }, []);

  const selectSession = async (id: string) => {
    setSelectedId(id);
    try {
      const data = await api.get<Message[]>(`/manager/chat/sessions/${id}/messages`);
      setMessages(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!selectedId) return;
    const interval = setInterval(async () => {
      try {
        const data = await api.get<Message[]>(`/manager/chat/sessions/${selectedId}/messages`);
        setMessages(data);
      } catch (err) {}
    }, 3000);
    return () => clearInterval(interval);
  }, [selectedId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || !selectedId || sending) return;
    setSending(true);
    const content = input.trim();
    setInput("");
    try {
      await api.post(`/manager/chat/sessions/${selectedId}/messages`, { content });
      const data = await api.get<Message[]>(`/manager/chat/sessions/${selectedId}/messages`);
      setMessages(data);
      fetchSessions();
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  const closeSession = async (id: string) => {
    try {
      await api.patch(`/manager/chat/sessions/${id}/close`);
      fetchSessions();
      if (selectedId === id) setSelectedId(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const openSessions = sessions.filter((s) => s.status === "open");
  const closedSessions = sessions.filter((s) => s.status !== "open");
  const selectedSession = sessions.find((s) => s.id === selectedId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Chat client</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Répondez aux messages de vos clients en temps réel</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" style={{ height: "calc(100vh - 200px)", minHeight: "500px" }}>
        {/* Sessions List */}
        <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] flex flex-col overflow-hidden">
          <div className="p-4 border-b border-gray-100 dark:border-[#2D2D2D] shrink-0">
            <h2 className="font-bold text-gray-900 dark:text-white">Conversations ({openSessions.length} ouvertes)</h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            {loading && (
              <div className="p-8 text-center text-gray-400 text-sm">Chargement...</div>
            )}
            {!loading && openSessions.length === 0 && closedSessions.length === 0 && (
              <div className="p-8 text-center text-gray-400 text-sm">
                <MessageCircle size={32} className="mx-auto mb-2 opacity-50" />
                Aucune conversation
              </div>
            )}
            {openSessions.map((s) => (
              <button
                key={s.id}
                onClick={() => selectSession(s.id)}
                className={`w-full text-left p-4 border-b border-gray-50 dark:border-[#2D2D2D] hover:bg-gray-50 dark:hover:bg-[#111111] transition-colors ${
                  selectedId === s.id ? "bg-red-50 dark:bg-red-900/10" : ""
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-green-500 shrink-0"></span>
                      <span className="font-semibold text-gray-900 dark:text-white text-sm truncate">{s.clientName}</span>
                    </div>
                    {s.messages[0] && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">{s.messages[0].content}</p>
                    )}
                  </div>
                  <span className="text-[10px] text-gray-400 shrink-0 ml-2">
                    {new Date(s.lastMessageAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              </button>
            ))}
            {closedSessions.length > 0 && (
              <div className="px-4 py-2 text-xs font-medium text-gray-400 uppercase bg-gray-50 dark:bg-[#111111]">Fermées</div>
            )}
            {closedSessions.map((s) => (
              <button
                key={s.id}
                onClick={() => selectSession(s.id)}
                className="w-full text-left p-4 border-b border-gray-50 dark:border-[#2D2D2D] hover:bg-gray-50 dark:hover:bg-[#111111] transition-colors opacity-60"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle size={12} className="text-gray-400 shrink-0" />
                  <span className="font-medium text-gray-900 dark:text-white text-sm truncate">{s.clientName}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className="lg:col-span-2 bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] flex flex-col overflow-hidden">
          {!selectedId ? (
            <div className="flex-1 flex items-center justify-center text-gray-400">
              <div className="text-center">
                <MessageCircle size={48} className="mx-auto mb-3 opacity-50" />
                <p>Sélectionnez une conversation</p>
              </div>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-gray-100 dark:border-[#2D2D2D] flex justify-between items-center shrink-0">
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white">{selectedSession?.clientName}</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {selectedSession?.status === "open" ? "En ligne" : "Fermée"}
                    {selectedSession?.clientEmail && ` · ${selectedSession.clientEmail}`}
                  </p>
                </div>
                {selectedSession?.status === "open" && (
                  <button
                    onClick={() => closeSession(selectedId)}
                    className="px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-[#2D2D2D] rounded-lg hover:bg-gray-50 dark:hover:bg-[#111111] transition-colors"
                  >
                    Fermer
                  </button>
                )}
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.sender === "MANAGER" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[75%] px-3.5 py-2 rounded-2xl text-sm ${
                      msg.sender === "MANAGER"
                        ? "bg-[#E8181B] text-white rounded-br-md"
                        : "bg-gray-100 dark:bg-[#2D2D2D] text-gray-900 dark:text-white rounded-bl-md"
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              {selectedSession?.status === "open" && (
                <div className="p-3 border-t border-gray-100 dark:border-[#2D2D2D] shrink-0">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Votre réponse..."
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      className="flex-1 px-3.5 py-2 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#E8181B]/50"
                    />
                    <button
                      onClick={sendMessage}
                      disabled={!input.trim() || sending}
                      className="p-2.5 bg-[#E8181B] hover:bg-red-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 text-white rounded-xl transition-colors"
                    >
                      <Send size={16} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
