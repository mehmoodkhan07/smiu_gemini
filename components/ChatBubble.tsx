"use client";
import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Copy, Check, Volume2, VolumeX, Terminal, User } from "lucide-react";

interface ChatBubbleProps {
  role: string;
  content: string;
  animate?: boolean;
}

// Sub-component for the code-block copy button
const CodeCopyButton = ({ code }: { code: string }) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={copyToClipboard}
      className="flex items-center gap-1.5 text-[10px] text-slate-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10 px-2 py-1 rounded border border-white/5"
    >
      {copied ? (
        <>
          <Check size={12} className="text-emerald-500" />
          <span className="text-emerald-500">Copied!</span>
        </>
      ) : (
        <>
          <Copy size={12} />
          <span>COPY</span>
        </>
      )}
    </button>
  );
};

export default function ChatBubble({ role, content, animate = false }: ChatBubbleProps) {
  const isAI = role === "assistant";
  const [displayedContent, setDisplayedContent] = useState(animate && isAI ? "" : content);
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    if (isAI && animate) {
      let index = 0;
      const interval = setInterval(() => {
        setDisplayedContent(content.slice(0, index));
        index++; 
        
        if (index > content.length) clearInterval(interval);
      }, 8); // <--- CHANGE THIS NUMBER (Lower is faster)
      
      return () => clearInterval(interval);
    } else {
      setDisplayedContent(content);
    }
  }, [content, isAI, animate]);

  useEffect(() => {
    return () => { if (window.speechSynthesis) window.speechSynthesis.cancel(); };
  }, []);

  const copyFullText = () => {
    if (!content) return;
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleSpeech = () => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(content);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  return (
    <div className={`flex gap-3 md:gap-4 p-4 md:p-6 transition-all animate-in fade-in slide-in-from-bottom-2 duration-300 ${
      isAI ? "bg-white/[0.02] border-y border-white/5" : "bg-transparent"
    }`}>
      <div className={`w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl flex items-center justify-center shrink-0 shadow-2xl ${
        isAI ? "bg-gradient-to-br from-blue-600 to-indigo-700 text-white ring-2 ring-blue-400/20" : "bg-slate-800 text-slate-400 border border-slate-700"
      }`}>
        {isAI ? <Terminal size={18} /> : <User size={18} />}
      </div>
      
      <div className="flex-1 space-y-3 overflow-hidden min-w-0">
        <div className="flex items-center justify-between gap-2">
            <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 truncate">
                {isAI ? "Assistant Intelligence" : "User Query"}
            </span>
            <div className="flex items-center gap-2 md:gap-3 shrink-0">
                {isAI && (
                  <button onClick={toggleSpeech} className={`p-1.5 rounded-md hover:bg-white/5 transition-colors ${isSpeaking ? "text-blue-400 bg-blue-400/10" : "text-slate-600"}`}>
                    {isSpeaking ? <VolumeX size={14} /> : <Volume2 size={14} />}
                  </button>
                )}
                <button onClick={copyFullText} className="flex items-center gap-1.5 text-[9px] md:text-[10px] text-slate-500 hover:text-white transition-all uppercase font-bold bg-white/5 px-2.5 py-1 rounded-md border border-white/5">
                  {copied ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                  <span className="hidden sm:inline">{copied ? "Copied" : "Copy"}</span>
                </button>
            </div>
        </div>

        <div className="text-sm md:text-base leading-relaxed text-slate-300 prose prose-invert max-w-none break-words">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              p: ({ children }) => <p className="mb-4 last:mb-0 leading-relaxed text-slate-300/90">{children}</p>,
              code({ node, inline, className, children, ...props }: any) {
                const match = /language-(\w+)/.exec(className || "");
                const codeString = String(children).replace(/\n$/, "");
                
                return !inline && match ? (
                  <div className="relative my-6 rounded-lg overflow-hidden border border-white/10 shadow-2xl group/code">
                    <div className="bg-slate-800/80 backdrop-blur-md px-4 py-2 text-[10px] text-slate-400 border-b border-white/5 flex justify-between items-center uppercase tracking-widest font-bold">
                        <span className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-blue-500" />
                          {match[1]}
                        </span>
                        {/* THE NEW CODE COPY BUTTON IS HERE */}
                        <CodeCopyButton code={codeString} />
                    </div>
                    <div className="overflow-x-auto custom-scrollbar">
                      <SyntaxHighlighter
                        style={oneDark}
                        language={match[1]}
                        PreTag="div"
                        customStyle={{ margin: 0, padding: '1.25rem', fontSize: '0.85rem', background: '#0a0f1d', lineHeight: '1.6' }}
                        {...props}
                      >
                        {codeString}
                      </SyntaxHighlighter>
                    </div>
                  </div>
                ) : (
                  <code className="bg-white/10 text-blue-300 px-1.5 py-0.5 rounded text-[0.9em] font-mono font-medium" {...props}>
                    {children}
                  </code>
                );
              },
              ul: ({children}) => <ul className="list-disc ml-5 mb-4 space-y-2 text-slate-300/90">{children}</ul>,
              ol: ({children}) => <ol className="list-decimal ml-5 mb-4 space-y-2 text-slate-300/90">{children}</ol>,
              a: ({children, href}) => <a href={href} className="text-blue-400 underline decoration-blue-400/30 underline-offset-4 hover:text-blue-300 transition-colors" target="_blank" rel="noopener noreferrer">{children}</a>,
              blockquote: ({children}) => <blockquote className="border-l-2 border-blue-500/50 pl-4 italic text-slate-400 my-4">{children}</blockquote>
            }}
          >
            {displayedContent}
          </ReactMarkdown>

          {isAI && animate && displayedContent.length < content.length && (
            <span className="inline-block w-1.5 h-4 ml-1 bg-blue-500 animate-pulse align-middle rounded-full" />
          )}
        </div>
      </div>
    </div>
  );
}