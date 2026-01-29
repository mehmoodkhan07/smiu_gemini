"use client";
import { useState } from "react";
import { Check, Loader2 } from "lucide-react";

interface Tier {
  name: string;
  price: string;
  priceId: string | null;
  description: string;
  features: string[];
  buttonText: string;
  active: boolean;
  isFree: boolean;
}

const tiers: Tier[] = [
  {
    name: "Guest",
    price: "Free",
    priceId: null,
    description: "Perfect for trying out SMIU GPT.",
    features: ["3 queries per day", "Standard response speed", "Text-only engine"],
    buttonText: "Current Plan",
    active: false,
    isFree: true,
  },
  {
    name: "SMIU Member",
    price: "$9",
    priceId: "price_1SuAUQDZtuWSTJCDwDRj7aNq", 
    description: "Enhanced access for regular users.",
    features: ["50 queries per day", "Priority processing", "Code block features", "Early access to tools"],
    buttonText: "Upgrade to Member",
    active: true,
    isFree: false,
  },
  {
    name: "Pro Developer",
    price: "$29",
    // Ensure this is your REAL price_... ID from Stripe
    priceId: "price_1SuAcgDZtuWSTJCDuOF87aW8", 
    description: "Unlimited power for professionals.",
    features: ["Unlimited queries", "GPT-4o / Latest Models", "API Key Access", "24/7 Priority Support"],
    buttonText: "Go Pro",
    active: false,
    isFree: false,
  },
];

export default function PricingTable() {
  const [loadingId, setLoadingId] = useState<string | null>(null);

// Inside PricingTable.tsx
const handleUpgrade = async (priceId: string | null, name: string) => {
    if (!priceId) return;
  
    setLoadingId(name);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          priceId, 
          email: "user@example.com" // Replace with real user email
        }),
      });
  
      const data = await response.json();
  
      if (data.error) {
        throw new Error(data.error);
      }
  
      // Modern Redirect Method
      if (data.url) {
        window.location.assign(data.url);
      } else {
        // This is the error you were seeing because data.url was undefined
        throw new Error("Stripe did not return a checkout URL.");
      }
  
    } catch (error: any) {
      console.error("Payment Error:", error);
      alert(error.message);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="py-20 px-4 bg-[#020617] min-h-screen flex items-center selection:bg-blue-500/30">
      <div className="max-w-6xl mx-auto w-full">
        {/* Header Section */}
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight">
            Ready to scale your <span className="text-blue-500">Intelligence?</span>
          </h2>
          <p className="text-slate-400 text-base md:text-lg max-w-2xl mx-auto">
            Unlock higher limits and advanced features tailored for SMIU developers.
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {tiers.map((tier, idx) => (
            <div 
              key={idx}
              className={`relative rounded-3xl p-8 border transition-all duration-500 flex flex-col ${
                tier.active 
                  ? "bg-white/[0.04] border-blue-500 shadow-[0_0_50px_-12px_rgba(59,130,246,0.4)] scale-105 z-10" 
                  : "bg-white/[0.01] border-white/10 hover:border-white/25 hover:-translate-y-1"
              }`}
            >
              {tier.active && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[11px] font-black px-4 py-1.5 rounded-full uppercase tracking-[0.15em] shadow-xl">
                  Recommended
                </div>
              )}

              <div className="mb-8">
                <h3 className="text-xl font-bold text-slate-100 mb-2">{tier.name}</h3>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-5xl font-black text-white">{tier.price}</span>
                  {!tier.isFree && <span className="text-slate-500 text-sm font-medium">/month</span>}
                </div>
                <p className="text-slate-400 text-sm leading-relaxed min-h-[40px]">{tier.description}</p>
              </div>

              <div className="space-y-4 mb-10 flex-1">
                <div className="text-[10px] font-bold text-slate-600 uppercase tracking-widest border-b border-white/5 pb-2">
                  What's Included
                </div>
                {tier.features.map((feature, fIdx) => (
                  <div key={fIdx} className="flex items-start gap-3 text-sm text-slate-300">
                    <Check size={18} className="text-blue-500 shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>

              <button 
                onClick={() => handleUpgrade(tier.priceId, tier.name)}
                disabled={tier.isFree || (!!loadingId && loadingId !== tier.name)}
                className={`w-full py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
                  tier.active 
                    ? "bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-900/20" 
                    : tier.isFree 
                      ? "bg-white/5 text-slate-500 border border-white/5 cursor-default"
                      : "bg-white/10 hover:bg-white/20 text-white border border-white/10"
                }`}
              >
                {loadingId === tier.name ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  tier.buttonText
                )}
              </button>
            </div>
          ))}
        </div>

        {/* Trust Footer */}
        <div className="mt-16 flex flex-col items-center gap-4">
          <div className="flex items-center gap-6 opacity-40 grayscale hover:grayscale-0 transition-all">
             <span className="text-white font-bold tracking-tighter text-xl">STRIPE</span>
             <span className="text-white font-bold tracking-tighter text-xl">SMIU SECURE</span>
          </div>
          <p className="text-slate-600 text-[10px] uppercase tracking-[0.3em]">
            Encrypted Transaction Processing
          </p>
        </div>
      </div>
    </div>
  );
}