"use client";

import { useState, useEffect, useRef } from "react";
import { MessageCircle, Send, X, Minimize2 } from "lucide-react";
import { api } from "@/lib/api";

interface ChatWidgetProps {
  restaurantSlug: string;
  restaurantName: string;
  themeColor?: string;
}

interface Message {
  id: string;
  sender: "CLIENT" | "MANAGER";
  content: string;
  createdAt: string;
}

export default function ChatWidget({ restaurantSlug, restaurantName, themeColor = "#E8181B" }: ChatWidgetProps) {
  const [open, setOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [clientName, setClientName] = useState("");
  const [started, setStarted] = useState(false);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const startChat = async () => {
    if (!clientName.trim()) return;
    try {
      const session = await api.post<any>(`/restaurants/${restaurantSlug}/chat`, {
        clientName: clientName.trim(),
      });
      setSessionId(session.id);
      setStarted(true);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMessages = async () => {
    if (!sessionId) return;
    try {
      const data = await api.get<Message[]>(`/restaurants/${restaurantSlug}/chat/${sessionId}/messages`);
      setMessages(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!sessionId) return;
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [sessionId]);

  const sendMessage = async () => {
    if (!input.trim() || !sessionId || sending) return;
    setSending(true);
    const content = input.trim();
    setInput("");
    try {
      await api.post(`/restaurants/${restaurantSlug}/chat/${sessionId}/messages`, { content });
      await fetchMessages();
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {/* Floating Button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 text-white rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110"
          style={{ backgroundColor: themeColor, boxShadow: `0 8px 24px ${themeColor}50` }}
        >
          <MessageCircle size={24} />
        </button>
      )}

      {/* Chat Window */}
      {open && (
        <div className="fixed bottom-6 right-6 z-50 w-[360px] max-w-[calc(100vw-2rem)] bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-2xl border border-gray-200 dark:border-[#2D2D2D] flex flex-col overflow-hidden" style={{ height: "500px" }}>
          {/* Header */}
          <div className="text-white p-4 flex items-center justify-between shrink-0" style={{ background: `linear-gradient(135deg, ${themeColor}, ${themeColor}CC)` }}>
            <div>
              <div className="font-bold text-lg">{restaurantName}</div>
              <div className="text-white/80 text-xs">Chat en direct</div>
            </div>
            <button onClick={() => setOpen(false)} className="p-1 hover:bg-white/20 rounded-lg transition-colors">
              <X size={20} />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {!started ? (
              <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
                <MessageCircle size={48} className="text-gray-300 dark:text-gray-600" />
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white">Besoin d'aide ?</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Discutez directement avec l'équipe</p>
                </div>
                <input
                  type="text"
                  placeholder="Votre nom"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && startChat()}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2"
                  style={{ ["--tw-ring-color" as string]: `${themeColor}50` }}
                />
                <button
                  onClick={startChat}
                  disabled={!clientName.trim()}
                  className="w-full py-2.5 disabled:bg-gray-300 dark:disabled:bg-gray-700 text-white rounded-xl font-medium text-sm transition-colors"
                  style={{ backgroundColor: themeColor }}
                >
                  Démarrer le chat
                </button>
              </div>
            ) : (
              <>
                {messages.length === 0 && (
                  <div className="text-center text-sm text-gray-400 py-8">
                    En attente d'une réponse...
                  </div>
                )}
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.sender === "CLIENT" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[80%] px-3.5 py-2 rounded-2xl text-sm ${
                      msg.sender === "CLIENT"
                        ? "text-white rounded-br-md"
                        : "bg-gray-100 dark:bg-[#2D2D2D] text-gray-900 dark:text-white rounded-bl-md"
                    }`}
                      style={msg.sender === "CLIENT" ? { backgroundColor: themeColor } : {}}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </>
            )}
          </div>

          {/* Input */}
          {started && (
            <div className="p-3 border-t border-gray-100 dark:border-[#2D2D2D] shrink-0">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Votre message..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="flex-1 px-3.5 py-2 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2"
                  style={{ ["--tw-ring-color" as string]: `${themeColor}50` }}
                />
                <button
                  onClick={sendMessage}
                  disabled={!input.trim() || sending}
                  className="p-2.5 disabled:bg-gray-300 dark:disabled:bg-gray-700 text-white rounded-xl transition-colors"
                  style={{ backgroundColor: themeColor }}
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
