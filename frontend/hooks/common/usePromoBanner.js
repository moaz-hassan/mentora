"use client";

import { useState, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import { getGlobalPromo } from "@/lib/apiCalls/marketing/promo.apiCall";
import { getSessionItem, setSessionItem } from "@/lib/utils/storage";

const DISMISS_KEY = "promo-banner-dismissed";

function computeTimeLeft(expiresAt) {
  const diff = new Date(expiresAt) - new Date();
  if (diff <= 0) return "Expired";
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h ${minutes}m left`;
  return `${minutes}m left`;
}

export function usePromoBanner() {
  const [promo, setPromo] = useState(null);
  const [dismissed, setDismissed] = useState(false);
  const [timeLeft, setTimeLeft] = useState("");
  const pathname = usePathname();
  const isDashboard = pathname?.startsWith("/dashboard");

  useEffect(() => {
    if (isDashboard) return;
    if (getSessionItem(DISMISS_KEY)) {
      setDismissed(true);
      return;
    }

    let cancelled = false;
    (async () => {
      const data = await getGlobalPromo();
      if (!cancelled && data?.success && data.data) {
        setPromo(data.data);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isDashboard]);

  useEffect(() => {
    if (!promo?.expiresAt) return;
    const update = () => setTimeLeft(computeTimeLeft(promo.expiresAt));
    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, [promo]);

  const handleDismiss = useCallback(() => {
    setDismissed(true);
    setSessionItem(DISMISS_KEY, "true");
  }, []);

  const visible = !isDashboard && !dismissed && Boolean(promo);
  const discountText = promo
    ? promo.discountType === "percentage"
      ? `${promo.discountValue}% OFF`
      : `$${promo.discountValue} OFF`
    : "";

  return { promo, visible, discountText, timeLeft, handleDismiss };
}
