"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/pages/home/Header";
import Footer from "@/components/pages/home/Footer";

const AUTH_ROUTES = [
  "/login",
  "/sign-up",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
];

export default function SiteChrome({ children }) {
  const pathname = usePathname() || "/";

  const isAuthPage = AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
  const isDashboard = pathname.startsWith("/dashboard");
  const isLearningPlayer = /^\/enrollments\/[^/]+/.test(pathname);

  if (isAuthPage || isDashboard || isLearningPlayer) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Header />
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}
