"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Menu, Lock } from "lucide-react"; 
import ChatBubble from "@/components/ChatBubble";
import ChatInput from "@/components/ChatInput";
import Sidebar from "@/components/Sidebar";
import MessageSkeleton from "@/components/MessageSkeleton";

type Message = {
  role: "user" | "assistant";
  content: string;
};

const SUGGESTIONS = [
  { title: "Software Architect", icon: "🏗️", prompt: "Explain the difference between Microservices and Monolithic architecture." },
  { title: "Refactor Code", icon: "🛠️", prompt: "Review this React component and suggest performance improvements." },
  { title: "Career Advice", icon: "🎓", prompt: "What are the most in-demand skills for a CS student in 2026?" },
  { title: "Study Plan", icon: "📚", prompt: "Create a 4-week study plan for mastering Next.js and Tailwind CSS." },
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isMobileOpen, setMobileOpen] = useState(false); 
  const [showBlurWall, setShowBlurWall] = useState(false); // New state for blur wall
  
  const router = useRouter();
  const abortControllerRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkAuth = async () => {
      const res = await fetch("/api/me");
      if (res.ok) {
        setIsLoggedIn(true);
      } else {
        // Check if guest already reached limit on load
        const guestUsage = Number(localStorage.getItem("smiu_guest_prompts") || 0);
        if (guestUsage >= 3) setShowBlurWall(true);
      }
    };
    checkAuth();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: isHistoryLoading ? "auto" : "smooth",
      });
    }
  }, [messages, loading, isHistoryLoading]);

  const stopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setLoading(false);
    }
  };

  const loadChat = async (id: string) => {
    setLoading(true);
    setIsHistoryLoading(true);
    setMobileOpen(false); 
    try {
      const res = await fetch(`/api/chat/${id}`);
      const data = await res.json();
      if (data.messages) {
        setMessages(data.messages.map((m: any) => ({
          role: m.role,
          content: m.content
        })));
        setCurrentChatId(id);
      }
    } catch (err) {
      console.error("Failed to load chat:", err);
    } finally {
      setLoading(false);
      setTimeout(() => setIsHistoryLoading(false), 100);
    }
  };

  const sendMessage = async (overrideInput?: string) => {
    const textToSend = overrideInput || input;
    if (!textToSend.trim() || loading || showBlurWall) return;

    if (!isLoggedIn) {
      const guestUsage = Number(localStorage.getItem("smiu_guest_prompts") || 0);
      if (guestUsage >= 3) {
        setShowBlurWall(true);
        return;
      }
      localStorage.setItem("smiu_guest_prompts", (guestUsage + 1).toString());
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const userMsg: Message = { role: "user", content: textToSend };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    setIsHistoryLoading(false);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          messages: [...messages, userMsg],
          userId: "current-user", 
          conversationId: currentChatId,
        }),
      });

      if (!res.ok) throw new Error("API Error");

      const data = await res.json();
      if (data.conversationId) setCurrentChatId(data.conversationId);
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
      
      // Check again after message to see if limit was hit
      if (!isLoggedIn) {
        const usage = Number(localStorage.getItem("smiu_guest_prompts") || 0);
        if (usage >= 3) {
            // Delay slightly so user sees the message before it blurs
            setTimeout(() => setShowBlurWall(true), 1500);
        }
      }
    } catch (error: any) {
      if (error.name !== "AbortError") {
        setMessages((prev) => [...prev, { 
          role: "assistant", 
          content: "❌ Error: The SMIU Engine could not generate a response." 
        }]);
      }
    } finally {
      setLoading(false);
      abortControllerRef.current = null;
    }
  };

  return (
    <main className="flex h-screen bg-[#020617] text-slate-200 overflow-hidden font-sans relative">
      <Sidebar 
        onSelectChat={loadChat} 
        currentChatId={currentChatId} 
        isMobileOpen={isMobileOpen} 
        setMobileOpen={setMobileOpen} 
      />

      <div className="flex-1 flex flex-col relative min-w-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#020617] to-[#020617]">
        
        <header className="h-16 border-b border-white/5 flex items-center px-4 md:px-8 justify-between backdrop-blur-xl bg-slate-950/30 sticky top-0 z-50">
          <div className="flex items-center gap-3 md:gap-4">
            <button 
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 -ml-2 text-slate-400 hover:text-white transition-colors"
            >
              <Menu size={20} />
            </button>

            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-[10px] font-bold shadow-lg shadow-blue-500/20 shrink-0">AI</div>
            <div className="overflow-hidden">
              <h1 className="text-[10px] md:text-xs font-black tracking-[0.2em] md:tracking-[0.3em] text-white/90 uppercase truncate">SMIU GPT</h1>
              <p className="text-[8px] md:text-[9px] text-emerald-500 font-bold uppercase tracking-widest">Active System</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 md:gap-3">
            {!isLoggedIn && (
               <div className="px-2 md:px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-[8px] md:text-[10px] text-amber-500 font-bold uppercase tracking-tighter shrink-0">
                Guest Mode
              </div>
            )}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">v1.1.0</span>
            </div>
          </div>
        </header>

        {/* Message Container with Conditional Blur */}
        <div ref={scrollRef} className={`flex-1 overflow-y-auto custom-scrollbar relative ${showBlurWall ? "overflow-hidden" : ""}`}>
          <div className={`max-w-4xl mx-auto min-h-full flex flex-col justify-start py-4 md:py-8 transition-all duration-700 ${showBlurWall ? "blur-md pointer-events-none select-none" : ""}`}>
            
            {messages.length === 0 && !loading ? (
              <div className="flex-1 flex flex-col items-center justify-center px-6 text-center animate-in fade-in duration-700">
                <div className="relative mb-6 md:mb-8">
                  <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full" />
                  <div className="relative w-16 h-16 md:w-20 md:h-20 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl md:rounded-3xl flex items-center justify-center shadow-2xl border border-white/20 transform -rotate-3 hover:rotate-0 transition-transform cursor-default">
                    <span className="text-3xl md:text-4xl">✨</span>
                  </div>
                </div>
                
                <h2 className="text-2xl md:text-3xl font-black text-white mb-3">Welcome to SMIU GPT</h2>
                <p className="text-slate-400 max-w-xs md:max-w-sm mb-8 md:mb-12 text-xs md:text-sm leading-relaxed">
                  Your university AI companion for code, study, and research.
                </p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl px-2 md:px-4">
                  {SUGGESTIONS.map((item) => (
                    <button 
                      key={item.title}
                      onClick={() => sendMessage(item.prompt)}
                      className="group p-3 md:p-4 text-left rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.06] hover:border-blue-500/30 transition-all"
                    >
                      <div className="flex items-center gap-3 mb-1">
                        <span className="text-base md:text-lg group-hover:scale-110 transition-transform">{item.icon}</span>
                        <h3 className="text-[10px] md:text-xs font-bold text-slate-200 group-hover:text-white">{item.title}</h3>
                      </div>
                      <p className="text-[9px] md:text-[10px] text-slate-500 line-clamp-1 italic">"{item.prompt}"</p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4 px-3 md:px-4">
              {messages.map((m, i) => (
                <ChatBubble 
                  key={i} 
                  role={m.role} 
                  content={m.content} 
                  animate={!isHistoryLoading && i === messages.length - 1 && m.role === "assistant"} 
                />
              ))}
                {loading && <MessageSkeleton />}
              </div>
            )}
          </div>

          {/* GUEST BLUR OVERLAY */}
          {showBlurWall && (
            <div className="absolute inset-0 z-[60] flex items-center justify-center p-6 bg-slate-950/20 backdrop-blur-[2px]">
              <div className="bg-[#0f172a] border border-white/10 p-8 rounded-3xl shadow-2xl max-w-sm w-full text-center animate-in zoom-in-95 duration-300">
                <div className="w-16 h-16 bg-blue-600/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Lock className="text-blue-500" size={32} />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Limit Reached</h3>
                <p className="text-slate-400 text-sm mb-8 leading-relaxed">
                  You've used your 3 free guest messages. Sign in to save your chats and continue the conversation.
                </p>
                <button 
                  onClick={() => router.push("/login")}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-600/20 transition-all active:scale-95"
                >
                  Login / Sign Up
                </button>
                <button 
                  onClick={() => setShowBlurWall(false)}
                  className="mt-4 text-[10px] uppercase tracking-widest text-slate-500 hover:text-slate-300 font-bold transition-colors"
                >
                  View Blurred Content
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="w-full bg-gradient-to-t from-[#020617] via-[#020617] to-transparent pt-2 pb-4 md:pb-6 px-4">
          <div className="max-w-3xl mx-auto relative">
            <ChatInput 
              value={input} 
              onChange={setInput} 
              onSend={() => sendMessage()} 
              onStop={stopGeneration} 
              disabled={loading || showBlurWall} 
            />
            <div className="flex justify-center gap-4 mt-3 md:mt-4 opacity-40">
               <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-widest text-slate-500">Text-Only Engine</span>
               <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-widest text-slate-500">Abort Enabled</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}