// components/MessageSkeleton.tsx

export default function MessageSkeleton() {
    return (
      <div className="flex gap-4 p-6 bg-white/[0.01] border-y border-white/5 relative overflow-hidden group">
        {/* 1. Custom Shimmer Overlay */}
        <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/[0.03] to-transparent animate-shimmer" />
  
        {/* 2. Avatar Skeleton - Slightly more defined */}
        <div className="w-10 h-10 rounded-xl bg-slate-800/80 shrink-0 ring-1 ring-white/5 shadow-inner" />
        
        <div className="flex-1 space-y-5">
          {/* Header Skeleton */}
          <div className="flex justify-between items-center opacity-50">
            <div className="h-2 w-32 bg-slate-700/60 rounded-full" />
            <div className="h-2 w-16 bg-slate-800 rounded-full" />
          </div>
          
          {/* Natural Text Flow Skeleton */}
          <div className="space-y-3">
            {/* Main heading line */}
            <div className="h-3 w-3/4 bg-slate-800/80 rounded-md" />
            
            {/* Multi-line body with varied widths for "human" look */}
            <div className="space-y-2">
              <div className="h-2.5 w-full bg-slate-800/50 rounded-md" />
              <div className="h-2.5 w-[94%] bg-slate-800/50 rounded-md" />
              <div className="h-2.5 w-[85%] bg-slate-800/50 rounded-md" />
              <div className="h-2.5 w-[40%] bg-slate-800/50 rounded-md" />
            </div>
          </div>
  
          {/* Footer/Action Skeleton (Optional) */}
          <div className="flex gap-3 pt-1">
            <div className="h-4 w-12 bg-slate-800/40 rounded-md" />
            <div className="h-4 w-12 bg-slate-800/40 rounded-md" />
          </div>
        </div>
      </div>
    );
  }