"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, Loader2, LogOut } from "lucide-react";
import useAuthStore from "@/store/authStore";
import UserDropdownMenu from "./UserDropDownMenu";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import NotificationBell from "@/components/common/NotificationBell";

export default function Header() {
  const { isAuthenticated, user, clearAuth, isLoading } = useAuthStore();
  const [isInitializing, setIsInitializing] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const timer = setTimeout(() => setIsInitializing(false), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = () => {
    clearAuth();
    router.push("/");
  };

  const showLoader = isInitializing || isLoading;
  const teachHref =
    isAuthenticated && user?.role === "instructor"
      ? "/dashboard/instructor"
      : "/become-instructor";

  const navItems = [
    { label: "Courses", href: "/courses" },
    { label: "Paths", href: "/#skill-paths" },
    { label: "Teach", href: teachHref },
    { label: "About", href: "/about" },
    { label: "Help", href: "/help" },
  ];

  const isActive = (href) => {
    if (href.startsWith("/#")) return false;
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  return (
    <header
      className={`sticky z-50 w-full transition-all duration-300 ease-out ${
        isScrolled
          ? "top-3 px-3 sm:px-6 pointer-events-none"
          : "top-0 px-0 border-b border-border/80 bg-canvas/90 backdrop-blur-md"
      }`}
    >
      {/* Full-width sleek bar at top → MacBook/macOS narrow rounded-full liquid-glass pill on scroll */}
      <div
        className={`pointer-events-auto mx-auto flex items-center justify-between gap-3 transition-all duration-300 ease-out ${
          isScrolled
            ? "h-[52px] max-w-[780px] rounded-full border border-white/85 bg-white/75 px-3.5 sm:px-4 shadow-[0_14px_38px_-8px_rgba(20,45,48,0.18),inset_0_1px_0_rgba(255,255,255,0.95)] ring-1 ring-ink/10 backdrop-blur-2xl dark:border-white/15 dark:bg-[#101C20]/78 dark:ring-brand/20 dark:shadow-[0_18px_44px_-8px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(102,217,198,0.14)]"
            : "h-[64px] max-w-[1280px] rounded-none border-transparent bg-transparent px-6 shadow-none"
        }`}
      >
        {/* Left: Mentora Brand */}
        <Link
          href="/"
          className="flex items-center gap-2 shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <div
            className={`flex items-center justify-center rounded-full bg-brand text-brand-foreground shadow-sm transition-all duration-300 ${
              isScrolled ? "size-7" : "size-8"
            }`}
          >
            <span className="text-[13px] font-bold leading-none">m⌁</span>
          </div>
          <span
            className={`font-editorial-serif font-semibold tracking-tight text-ink transition-all duration-300 ${
              isScrolled ? "text-[19px] leading-none" : "text-[22px] leading-none"
            }`}
          >
            Mentora
          </span>
        </Link>

        {/* Center: Clean Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 font-editorial-mono text-[13px] font-semibold tracking-[0.1px]"
        >
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`rounded-full px-3 py-1.5 transition-colors ${
                  active
                    ? "bg-brand-tint text-brand"
                    : "text-ink-muted hover:bg-brand-tint/60 hover:text-brand"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Direct Theme Toggle + Notifications + Auth */}
        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle />

          {!showLoader && isAuthenticated && user?.role !== "admin" && (
            <NotificationBell />
          )}

          <div className="hidden md:flex items-center gap-1.5">
            {showLoader ? (
              <div className="flex w-[112px] items-center justify-center">
                <Loader2 className="size-4 animate-spin text-ink-muted" />
              </div>
            ) : !isAuthenticated ? (
              <>
                <Link
                  href="/login"
                  className={`font-editorial-mono flex items-center justify-center rounded-full text-[13px] font-semibold text-ink transition-colors hover:bg-brand-tint/60 hover:text-brand ${
                    isScrolled ? "h-8 px-3.5" : "h-9 px-4"
                  }`}
                >
                  Log in
                </Link>
                <Link
                  href="/sign-up"
                  className={`font-editorial-mono flex items-center justify-center rounded-full bg-brand text-[13px] font-semibold text-brand-foreground shadow-sm transition-colors hover:bg-brand-hover ${
                    isScrolled ? "h-8 px-4" : "h-9 px-4.5"
                  }`}
                >
                  Join free
                </Link>
              </>
            ) : (
              <UserDropdownMenu
                userName={`${user?.first_name || ""} ${user?.last_name || ""}`.trim()}
                userRole={user?.role}
                userAvatarUrl={
                  user?.profile?.avatar_url || user?.Profile?.avatar_url
                }
                onLogout={handleLogout}
              />
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={isMobileMenuOpen}
            className="flex md:hidden size-8 items-center justify-center rounded-full border border-border bg-surface text-ink hover:border-brand hover:text-brand cursor-pointer"
          >
            {isMobileMenuOpen ? (
              <X className="size-4" />
            ) : (
              <Menu className="size-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Glass Drawer */}
      {isMobileMenuOpen && (
        <div
          className={`pointer-events-auto md:hidden mx-auto mt-2 max-w-[780px] rounded-[22px] border border-border bg-surface/95 p-4 shadow-xl backdrop-blur-2xl space-y-3 ${
            isScrolled ? "" : "mx-4"
          }`}
        >
          <nav className="flex flex-col gap-1 font-editorial-mono text-[14px] font-semibold text-ink">
            {isAuthenticated && user && (
              <Link
                href={
                  user.role === "admin" || user.role === "instructor"
                    ? `/dashboard/${user.role}`
                    : "/enrollments"
                }
                onClick={() => setIsMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-brand bg-brand-tint/50"
              >
                {user.role === "admin" || user.role === "instructor"
                  ? "Dashboard"
                  : "My Learning"}
              </Link>
            )}

            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 hover:bg-brand-tint/60 hover:text-brand"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="border-t border-border pt-3">
            {!isAuthenticated ? (
              <div className="flex gap-2 font-editorial-mono">
                <Link
                  href="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex h-9 w-full items-center justify-center rounded-full border border-border bg-surface text-[13.5px] font-semibold text-ink hover:border-brand hover:text-brand"
                >
                  Log in
                </Link>
                <Link
                  href="/sign-up"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex h-9 w-full items-center justify-center rounded-full bg-brand text-[13.5px] font-semibold text-brand-foreground hover:bg-brand-hover"
                >
                  Join free
                </Link>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleLogout}
                className="font-editorial-mono flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[13.5px] font-semibold text-brand-danger hover:bg-brand-danger/10 cursor-pointer"
              >
                <LogOut className="size-4" />
                Log out
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
