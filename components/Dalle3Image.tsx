import Image from "next/image";
import { useState } from "react";

interface Dalle3ImageProps {
  src: string;
  prompt: string;
}

export default function Dalle3Image({ src, prompt }: Dalle3ImageProps) {
  const [isLoading, setLoading] = useState(true);

  return (
    <div className="relative mt-4 group rounded-2xl overflow-hidden border border-white/10 bg-slate-900/50">
      <Image
        src={src}
        alt={prompt}
        width={1024}
        height={1024}
        className={`
          duration-700 ease-in-out rounded-2xl
          ${isLoading ? "scale-110 blur-2xl grayscale" : "scale-100 blur-0 grayscale-0"}
        `}
        onLoadingComplete={() => setLoading(false)}
      />
      
      {/* Overlay showing the prompt used for generation */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
        <p className="text-[10px] text-slate-300 italic line-clamp-2">
          "{prompt}"
        </p>
      </div>
    </div>
  );
}