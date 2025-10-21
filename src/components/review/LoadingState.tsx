import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

interface LoadingStateProps {
  service: string;
}

const loadingMessages = [
  "Analyzing images...",
  "Identifying item details...",
  "Generating listing...",
  "Almost done...",
];

export function LoadingState({ service }: LoadingStateProps) {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % loadingMessages.length);
    }, 15000); // Change message every 15 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-12">
      <div className="flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
        <div className="text-center">
          <p className="text-white font-medium mb-1">{service}</p>
          <p className="text-gray-400 text-sm">{loadingMessages[messageIndex]}</p>
        </div>
      </div>
    </div>
  );
}
