"use client";

import { X, Gift, Clock } from "lucide-react";
import { usePromoBanner } from "@/hooks/common/usePromoBanner";

export default function GlobalPromoBanner() {
  const { promo, visible, discountText, timeLeft, handleDismiss } =
    usePromoBanner();

  if (!visible) return null;

  return (
    <div className="bg-gradient-to-r from-purple-600 via-blue-600 to-purple-600 text-white py-2.5 px-4 relative animate-gradient-x">
      <div className="container mx-auto flex items-center justify-center gap-4 text-sm md:text-base">
        <Gift className="w-5 h-5 animate-bounce" />
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="font-bold">{discountText}</span>
          <span>on all courses!</span>
          <span className="hidden sm:inline">Use code:</span>
          <code className="bg-white/20 px-2 py-0.5 rounded font-mono font-bold tracking-wider">
            {promo.code}
          </code>
        </div>
        <div className="hidden md:flex items-center gap-1 text-white/80">
          <Clock className="w-4 h-4" />
          <span className="text-xs">{timeLeft}</span>
        </div>
        <button
          onClick={handleDismiss}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-white/10 rounded transition-colors"
          aria-label="Dismiss promotion"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
