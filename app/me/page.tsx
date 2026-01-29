"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  User, Mail, Phone, LogOut, ShieldCheck, 
  Cpu, MessageSquare, Lock, Save, ArrowLeft 
} from "lucide-react";

export default function Me() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  
  // Form States
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  
  const router = useRouter();

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch("/api/auth/me"); // Updated endpoint to match auth logic
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        const data = await res.json();
        setUser(data);
        setName(data.name);
      } catch (err) {
        console.error("Error fetching user:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchUser();
  }, [router]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const res = await fetch("/api/auth/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, password }),
      });
      
      if (res.ok) {
        alert("Profile updated successfully!");
        setPassword(""); // Clear password field
      } else {
        alert("Update failed.");
      }
    } catch (err) {
      alert("An error occurred.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  if (loading) return (
    <div className="flex h-screen bg-[#020617] items-center justify-center">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    </div>
  );

  return (
    <main className="flex h-screen bg-[#020617] text-slate-200 font-sans">
      <Sidebar onSelectChat={() => router.push("/")} currentChatId={null}/>
      
      <div className="flex-1 p-6 md:p-12 overflow-y-auto bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#020617] to-[#020617]">
        <div className="max-w-4xl mx-auto">
          
          <div className="flex items-center justify-between mb-10">
            <div>
              <h1 className="text-3xl font-black text-white tracking-tight">Account Settings</h1>
              <p className="text-slate-500 text-sm mt-1">Manage your SMIU GPT profile and preferences.</p>
            </div>
            <Link href="/" className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition flex items-center gap-2">
              <ArrowLeft size={14}/> Return to Chat
            </Link>
          </div>

          <form onSubmit={handleUpdate} className="bg-white/[0.02] backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <ShieldCheck size={120} />
            </div>

            <div className="flex flex-col md:flex-row items-center gap-8 mb-10 relative">
              <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-4xl font-black shadow-2xl ring-4 ring-blue-500/20">
                {name?.[0]?.toUpperCase() || "U"}
              </div>
              <div className="text-center md:text-left">
                <h2 className="text-2xl font-bold text-white">{name || "Member User"}</h2>
                <div className="flex items-center gap-2 text-blue-400 text-sm font-medium mt-1">
                  <ShieldCheck size={14} />
                  Verified Developer Account
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <User size={12}/> Display Name
                </label>
                <input 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white/[0.03] p-4 rounded-xl border border-white/5 text-slate-300 focus:border-blue-500 outline-none transition"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <Mail size={12}/> Email Address
                </label>
                <div className="bg-white/[0.01] p-4 rounded-xl border border-white/5 text-slate-500 cursor-not-allowed">
                  {user?.email}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <Lock size={12}/> New Password
                </label>
                <input 
                  type="password"
                  placeholder="Leave blank to keep current"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/[0.03] p-4 rounded-xl border border-white/5 text-slate-300 focus:border-blue-500 outline-none transition"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <Phone size={12}/> Contact Number
                </label>
                <div className="bg-white/[0.01] p-4 rounded-xl border border-white/5 text-slate-500 cursor-not-allowed">
                  {user?.number || "Not Provided"}
                </div>
              </div>
            </div>

            <div className="mt-12 pt-8 border-t border-white/5 flex flex-wrap gap-4">
              <button 
                type="submit"
                disabled={isUpdating}
                className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-xl font-bold transition shadow-lg shadow-blue-600/20 active:scale-95 disabled:opacity-50 flex items-center gap-2"
              >
                <Save size={18} /> {isUpdating ? "Saving..." : "Save Changes"}
              </button>
              <button 
                type="button"
                onClick={handleLogout}
                className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-8 py-3 rounded-xl font-bold transition flex items-center gap-2 active:scale-95"
              >
                <LogOut size={18} /> Logout
              </button>
            </div>
          </form>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
             <StatCard icon={<MessageSquare size={16}/>} label="Total Chats" value={user?._count?.conversations || "0"} />
             <StatCard icon={<Cpu size={16}/>} label="Local Engine" value="GPT-5-SMIU" color="text-blue-400" />
             <StatCard icon={<ShieldCheck size={16}/>} label="User Tier" value="Pro Developer" color="text-purple-400" />
          </div>
        </div>
      </div>
    </main>
  );
}

function StatCard({ label, value, color = "text-white", icon }: any) {
  return (
    <div className="bg-white/[0.02] border border-white/5 p-6 rounded-2xl backdrop-blur-sm">
      <div className="flex items-center gap-2 text-slate-500 mb-2">
        {icon}
        <p className="text-[10px] font-black uppercase tracking-widest">{label}</p>
      </div>
      <p className={`text-xl font-bold ${color}`}>{value}</p>
    </div>
  );
}