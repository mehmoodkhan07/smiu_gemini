"use client";

import { useState } from "react";
import { Mic, Send, Square, Loader2 } from "lucide-react"; // npm install lucide-react

type Props = {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  onStop: () => void; // Added for the stop functionality
  disabled?: boolean;
};

// Handle TypeScript for Web Speech API
declare global {
  interface Window {
    webkitSpeechRecognition: any;
  }
}

export default function ChatInput({
  value,
  onChange,
  onSend,
  onStop,
  disabled,
}: Props) {
  const [isListening, setIsListening] = useState(false);

  // Voice recognition logic
  function startVoice() {
    const SpeechRecognition = window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Browser does not support voice recognition.");
      return;
    }

    const rec = new SpeechRecognition();
    rec.lang = "en-US";
    
    rec.onstart = () => setIsListening(true);
    rec.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript;
      onChange(transcript);
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    
    rec.start();
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey && !disabled) {
      e.preventDefault();
      onSend();
    }
  };

  return (
    <div className="w-full">
      <div className="relative group max-w-4xl mx-auto">
        {/* 1. Outer Glow effect on focus */}
        <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500/20 to-indigo-500/20 rounded-2xl blur opacity-0 group-focus-within:opacity-100 transition duration-500" />
        
        {/* 2. Glass Container */}
        <div className="relative flex items-end gap-2 p-2 bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl transition-all duration-300 group-focus-within:border-blue-500/40">
          
          {/* Voice Input Button */}
          <button
            type="button"
            onClick={startVoice}
            disabled={disabled}
            className={`p-3 rounded-xl transition-all ${
              isListening 
                ? "text-red-500 bg-red-500/10 animate-pulse" 
                : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <Mic size={20} />
          </button>

          {/* Text Area (Auto-expanding style) */}
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask SMIU GPT anything..."
            rows={1}
            disabled={disabled && !isListening}
            className="flex-1 max-h-48 min-h-[44px] bg-transparent border-none focus:ring-0 text-slate-200 placeholder-slate-500 py-3 px-2 resize-none text-sm md:text-base custom-scrollbar"
          />

          <div className="flex items-center gap-2 pb-1 pr-1">
            {/* 3. Conditional Stop/Send Button */}
            {disabled ? (
              <button
                onClick={onStop}
                className="p-3 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-all active:scale-95 flex items-center gap-2 group/stop"
              >
                <Square size={18} className="group-hover/stop:fill-current" />
                <span className="text-[10px] font-bold uppercase tracking-wider hidden md:inline">Stop</span>
              </button>
            ) : (
              <button
                onClick={onSend}
                disabled={!value.trim()}
                className="p-3 rounded-xl bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-20 disabled:grayscale transition-all active:scale-95 shadow-lg shadow-blue-500/20"
              >
                <Send size={18} />
              </button>
            )}
          </div>
        </div>
      </div>
      
      {/* Visual Feedback for Voice */}
      {isListening && (
        <div className="flex justify-center mt-3">
          <div className="px-4 py-1.5 rounded-full bg-red-500/10 border border-red-500/20 flex items-center gap-2 animate-bounce">
            <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
            <span className="text-[10px] text-red-400 font-bold uppercase tracking-widest">Listening...</span>
          </div>
        </div>
      )}
    </div>
  );
}