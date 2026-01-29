"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Plus, 
  MessageSquare, 
  Trash2, 
  ChevronLeft, 
  ChevronRight, 
  User,
  History,
  ShieldAlert,
  Zap,
  LogOut,
  X,
  Crown
} from "lucide-react";

interface SidebarProps {
  onSelectChat: (id: string) => void;
  currentChatId: string | null;
  isMobileOpen?: boolean;
  setMobileOpen?: (open: boolean) => void;
}

export default function Sidebar({ 
  onSelectChat, 
  currentChatId, 
  isMobileOpen, 
  setMobileOpen 
}: SidebarProps) {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [quota, setQuota] = useState<{ 
    count: number; 
    limit: number; 
    isMember: boolean; 
    userName?: string; 
  } | null>(null);
  
  const router = useRouter();

  const fetchHistory = async () => {
    try {
      const res = await fetch("/api/conversations");
      const data = await res.json();
      if (Array.isArray(data)) setHistory(data);
    } catch (err) {
      console.error("History fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchQuota = async () => {
    try {
      const res = await fetch("/api/quota");
      const data = await res.json();
      setQuota(data);
    } catch (err) {
      console.error("Quota fetch error:", err);
    }
  };

  useEffect(() => {
    fetchHistory();
    fetchQuota();

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "b") {
        e.preventDefault();
        setIsCollapsed((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentChatId]);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this chat?")) {
      try {
        const res = await fetch(`/api/chat/${id}`, { method: "DELETE" });
        if (res.ok) {
          setHistory((prev) => prev.filter((chat) => chat.id !== id));
          if (currentChatId === id) window.location.href = "/";
        }
      } catch (err) {
        alert("Failed to delete chat.");
      }
    }
  };

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) window.location.href = "/login";
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] md:hidden transition-opacity"
          onClick={() => setMobileOpen?.(false)}
        />
      )}

      <aside 
        className={`fixed md:relative h-screen bg-slate-950 md:bg-slate-950/40 backdrop-blur-2xl border-r border-white/5 flex flex-col transition-all duration-500 ease-in-out z-[70] 
          ${isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
          ${isCollapsed ? "w-20" : "w-72"}
          ${isCollapsed && !isMobileOpen ? "w-20" : "w-[280px] md:w-72"}
        `}
      >
        {/* Floating Toggle Button (Desktop Only) */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-10 z-50 w-6 h-6 bg-blue-600 border border-white/20 rounded-full hidden md:flex items-center justify-center text-white hover:scale-110 transition-all shadow-lg shadow-blue-500/40"
        >
          {isCollapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
        </button>

        {/* Mobile Close Button */}
        <button 
          onClick={() => setMobileOpen?.(false)}
          className="md:hidden absolute right-4 top-5 text-slate-500 hover:text-white transition-colors"
        >
          <X size={20} />
        </button>

        {/* New Chat Button */}
        <div className="p-4 pt-16 md:pt-6">
          <button 
            onClick={() => {
              window.location.href = "/";
              setMobileOpen?.(false);
            }}
            className={`w-full flex items-center gap-3 bg-white/10 hover:bg-white/15 text-white border border-white/10 rounded-xl transition-all active:scale-[0.98] shadow-xl ${
              isCollapsed ? "justify-center p-3" : "px-4 py-3"
            }`}
          >
            <Plus size={18} className="text-blue-400" />
            {(!isCollapsed || isMobileOpen) && <span className="text-sm font-semibold tracking-wide">New Chat</span>}
          </button>
        </div>

        {/* History Section */}
        <div className="flex-1 overflow-y-auto px-3 custom-scrollbar">
          {(!isCollapsed || isMobileOpen) && (
            <div className="flex items-center gap-2 px-3 mb-4 mt-6 opacity-40">
              <History size={12} />
              <h2 className="text-[10px] font-black uppercase tracking-[0.2em]">Recent History</h2>
            </div>
          )}
          
          <nav className="space-y-2">
            {loading ? (
              <div className="px-3 space-y-3">
                {[1, 2, 3].map(i => <div key={i} className="h-10 w-full bg-white/5 rounded-lg animate-pulse" />)}
              </div>
            ) : history.length > 0 ? (
              history.map((chat) => (
                <div
                  key={chat.id}
                  onClick={() => {
                    onSelectChat(chat.id);
                    setMobileOpen?.(false);
                  }}
                  className={`group flex items-center rounded-xl cursor-pointer transition-all duration-300 ${
                    isCollapsed && !isMobileOpen ? "justify-center p-3" : "justify-between px-3 py-2.5"
                  } ${
                    currentChatId === chat.id 
                    ? "bg-blue-600/20 text-blue-400 border border-blue-500/30 shadow-[0_0_20px_rgba(37,99,235,0.15)]" 
                    : "text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <MessageSquare size={16} className={currentChatId === chat.id ? "text-blue-400" : "text-slate-500"} />
                    {(!isCollapsed || isMobileOpen) && (
                      <span className="truncate text-xs font-medium">
                        {chat.title || "Untitled Chat"}
                      </span>
                    )}
                  </div>
                  
                  {(!isCollapsed || isMobileOpen) && (
                    <button
                      onClick={(e) => handleDelete(e, chat.id)}
                      className="md:opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-500/20 hover:text-red-400 transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))
            ) : (
              (!isCollapsed || isMobileOpen) && <p className="px-3 text-[10px] text-slate-600 font-bold italic">No history found</p>
            )}
          </nav>
        </div>

        {/* Quota & Profile Sections */}
        <div className="mt-auto">
          {!isCollapsed || isMobileOpen ? (
            quota && !quota.isMember && (
              <div className="p-4 m-4 bg-white/[0.03] border border-white/10 rounded-2xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Guest Quota</span>
                  <span className={`text-[10px] font-bold ${quota.count >= quota.limit ? 'text-red-400' : 'text-blue-400'}`}>
                    {quota.count}/{quota.limit}
                  </span>
                </div>
                <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden mb-3">
                  <div 
                    className={`h-full transition-all duration-700 ease-out ${quota.count >= quota.limit ? 'bg-red-500' : 'bg-blue-500'}`}
                    style={{ width: `${Math.min((quota.count / quota.limit) * 100, 100)}%` }}
                  />
                </div>
                <button 
                  onClick={() => router.push("/signup")}
                  className={`w-full py-2 rounded-lg text-[10px] font-black uppercase tracking-tighter transition-all flex items-center justify-center gap-2 ${
                    quota.count >= quota.limit 
                    ? "bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20" 
                    : "bg-blue-600 hover:bg-blue-500 text-white"
                  }`}
                >
                  {quota.count >= quota.limit ? <><ShieldAlert size={12} /> Limit Reached</> : <><Zap size={12} /> Create Account</>}
                </button>
              </div>
            )
          ) : null}

          <div className="p-4 border-t border-white/5 bg-white/[0.02]">
            <div className="group relative">
              <Link href={quota?.isMember ? "/me" : "/login"} onClick={() => setMobileOpen?.(false)}>
                <div className={`flex items-center gap-3 cursor-pointer hover:bg-white/5 rounded-xl transition-all ${isCollapsed && !isMobileOpen ? "justify-center p-1" : "px-2 py-2"}`}>
                  <div className="relative shrink-0">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold text-white shadow-lg ${
                      quota?.isMember ? "bg-gradient-to-br from-blue-500 to-indigo-600" : "bg-slate-800 border border-white/10"
                    }`}>
                      {quota?.isMember && quota?.userName ? (
                        <span className="uppercase">{quota.userName[0]}</span>
                      ) : (
                        <User size={18} />
                      )}
                    </div>
                  </div>
                  {(!isCollapsed || isMobileOpen) && (
                    <div className="flex-1 text-xs overflow-hidden pr-8">
                      <p className="font-bold text-slate-200 truncate">{quota?.isMember ? (quota?.userName || "SMIU Member") : "Guest Mode"}</p>
                      <p className="text-[10px] text-blue-400 font-medium truncate uppercase tracking-tighter">Pro Developer</p>
                    </div>
                  )}
                </div>
              </Link>
              {(!isCollapsed || isMobileOpen) && quota?.isMember && (
                <button 
                  onClick={handleLogout}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-red-400 transition-all md:opacity-0 group-hover:opacity-100"
                >
                  <LogOut size={16} />
                </button>
              )}
              
            </div>
            <Link href="/pricing" className="flex items-center gap-2 p-3 text-blue-400 hover:bg-blue-500/10 rounded-lg transition-all">
                        <Crown size={20} />
                        <span className="font-bold uppercase tracking-widest text-xs">Upgrade to Pro</span>
                      </Link>
          </div>
        </div>
      </aside>
    </>
  );
}