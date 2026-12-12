"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import loginApiCall from "@/lib/apiCalls/auth/login.apiCall";
import useAuthStore from "@/store/authStore";
import AuthShell from "@/components/auth/AuthShell";

const INPUT_CLS =
  "h-[46px] w-full rounded-[10px] border border-border bg-surface px-3.5 text-[14px] text-ink placeholder:text-ink-muted/80 focus:border-2 focus:border-brand focus:outline-none focus:ring-[3px] focus:ring-brand-cyan/20 transition-all";

export default function LoginPage() {
  const router = useRouter();
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { setAuth } = useAuthStore();

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const response = await loginApiCall(loginData.email, loginData.password);
      if (response.success) {
        Cookies.set("authToken", response.data.token, {
          sameSite: "lax",
          secure: typeof window !== "undefined" && window.location.protocol === "https:",
        });
        if (localStorage.getItem("forgot_password_timer")) {
          localStorage.removeItem("forgot_password_timer");
        }
        setAuth(response.data.user);
        toast.success(response.message || "Login successful");
        router.push("/");
      } else {
        const msg =
          response.code === "EMAIL_NOT_VERIFIED"
            ? "Please verify your email address before signing in."
            : response.error || response.message || "Failed to login";
        toast.error(msg);
      }
    } catch (error) {
      toast.error(error.message || "Failed to login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <form onSubmit={handleLogin} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand">
            A NEW CHAPTER, OR A FAMILIAR ONE
          </p>
          <h2 className="text-[28px] sm:text-[34px] font-semibold leading-[1.08] tracking-tight text-ink">
            Welcome back.
          </h2>
          <p className="text-[14px] leading-[1.5] text-ink-muted">
            Login to continue your Mentora journey.
          </p>
        </div>

        <div className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="login-email" className="text-[12px] font-semibold text-ink">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={loginData.email}
              onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
              className={INPUT_CLS}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="login-password" className="text-[12px] font-semibold text-ink">
              Password
            </label>
            <div className="relative flex items-center">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                value={loginData.password}
                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                className={`${INPUT_CLS} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-1.5 flex size-9 items-center justify-center rounded-[8px] text-ink-muted hover:text-ink transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-[12px] font-semibold text-brand hover:text-brand-hover hover:underline transition-colors"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex h-[48px] w-full items-center justify-between rounded-[10px] bg-brand px-5 text-[14px] font-semibold text-brand-foreground hover:bg-brand-hover active:bg-brand-pressed disabled:opacity-60 transition-all cursor-pointer"
        >
          <span>{loading ? "Signing in..." : "Login"}</span>
          {loading ? <Loader2 className="size-5 animate-spin" /> : <ArrowRight className="size-5" />}
        </button>

        <p className="text-center text-[13px] text-ink-muted pt-1">
          New to Mentora?{" "}
          <Link href="/sign-up" className="font-semibold text-brand hover:text-brand-hover hover:underline">
            Create an account
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
