"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import loginApiCall from "@/lib/apiCalls/auth/login.apiCall";
import registerApiCall from "@/lib/apiCalls/auth/register.apiCalls";
import forgotPasswordApiCall from "@/lib/apiCalls/auth/forgotPassword.apiCall";
import resetPasswordApiCall from "@/lib/apiCalls/auth/resetPassword.apiCalls";
import verifyEmailApiCall from "@/lib/apiCalls/auth/verifyEmail.apiCalls";
import resendVerificationApiCall from "@/lib/apiCalls/auth/resendVerification.apiCall";
import { getNotifications } from "@/lib/apiCalls/notifications/notifications.apiCall";
import useAuthStore from "@/store/authStore";
import {
  getAuthToken,
  setAuthToken,
  clearAuthSession,
} from "@/lib/utils/authSession";
import {
  getStorageItem,
  getJsonStorage,
  setJsonStorage,
  removeStorageItem,
} from "@/lib/utils/storage";

const FORGOT_TIMER_KEY = "forgot_password_timer";

export function useAuthBootstrap() {
  const { user, fetchUser, clearAuth } = useAuthStore();

  useEffect(() => {
    const token = getAuthToken();
    if (token && !user && !getStorageItem("auth-store")) {
      fetchUser();
    } else if (!token) {
      clearAuth();
    }
  }, [user, fetchUser, clearAuth]);
}

export function useLogin() {
  const router = useRouter();
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState("");
  const [resending, setResending] = useState(false);
  const [resendSent, setResendSent] = useState(false);
  const { setAuth } = useAuthStore();

  const updateField = useCallback((field, value) => {
    setLoginData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const toggleShowPassword = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const handleResendVerification = useCallback(async () => {
    const targetEmail = unverifiedEmail || loginData.email;
    if (!targetEmail || resending) return;
    setResending(true);
    try {
      const res = await resendVerificationApiCall(targetEmail);
      if (res?.success) {
        setResendSent(true);
        toast.success(
          res.message || "A new verification link has been sent to your email."
        );
      } else {
        toast.error(res?.message || "Failed to resend verification email.");
      }
    } catch (err) {
      toast.error(err?.message || "Failed to resend verification email.");
    } finally {
      setResending(false);
    }
  }, [loginData.email, resending, unverifiedEmail]);

  const handleLogin = useCallback(
    async (e) => {
      if (e) e.preventDefault();
      setLoading(true);
      setUnverifiedEmail("");
      setResendSent(false);
      try {
        const response = await loginApiCall(loginData.email, loginData.password);
        if (response.success) {
          setAuthToken(response.data.token);
          removeStorageItem(FORGOT_TIMER_KEY);
          setAuth(response.data.user);
          toast.success(response.message || "Login successful");
          router.push("/");
        } else {
          if (response.code === "EMAIL_NOT_VERIFIED") {
            setUnverifiedEmail(loginData.email);
          }
          const msg =
            response.code === "EMAIL_NOT_VERIFIED"
              ? "Please verify your email address before signing in."
              : response.error || response.message || "Failed to login";
          toast.error(msg);
        }
      } catch (error) {
        if (error?.code === "EMAIL_NOT_VERIFIED") {
          setUnverifiedEmail(loginData.email);
        }
        toast.error(error?.message || error?.error || "Failed to login");
      } finally {
        setLoading(false);
      }
    },
    [loginData.email, loginData.password, router, setAuth]
  );

  return {
    loginData,
    updateField,
    loading,
    showPassword,
    toggleShowPassword,
    unverifiedEmail,
    resending,
    resendSent,
    handleLogin,
    handleResendVerification,
  };
}

export function useSignUp() {
  const [registerData, setRegisterData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const updateField = useCallback((field, value) => {
    setRegisterData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleRegister = useCallback(
    async (e) => {
      if (e) e.preventDefault();
      setLoading(true);
      try {
        const response = await registerApiCall(
          registerData.first_name,
          registerData.last_name,
          registerData.email,
          registerData.password,
          registerData.confirmPassword
        );
        if (response.success) {
          toast.success(
            response.message ||
              "Registration successful! Check your email to verify."
          );
          setRegistered(true);
        } else {
          toast.error(response.error || response.message || "Registration failed");
        }
      } catch (error) {
        toast.error(error?.message || "Registration failed");
      } finally {
        setLoading(false);
      }
    },
    [registerData]
  );

  return {
    registerData,
    updateField,
    loading,
    registered,
    showPassword,
    toggleShowPassword: () => setShowPassword((v) => !v),
    showConfirmPassword,
    toggleShowConfirmPassword: () => setShowConfirmPassword((v) => !v),
    handleRegister,
  };
}

export function useForgotPassword() {
  const [email, setEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ableToResend, setAbleToResend] = useState(true);
  const [ableToResendTimer, setAbleToResendTimer] = useState(60);

  useEffect(() => {
    const stored = getJsonStorage(FORGOT_TIMER_KEY, null);
    if (!stored) return;
    const now = Date.now();
    if (stored.expiresAt > now) {
      setEmail(stored.email || "");
      setResetSent(true);
      setAbleToResend(false);
      setAbleToResendTimer(Math.ceil((stored.expiresAt - now) / 1000));
    } else {
      removeStorageItem(FORGOT_TIMER_KEY);
    }
  }, []);

  useEffect(() => {
    if (!resetSent || ableToResend) return;
    const interval = setInterval(() => {
      setAbleToResendTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setAbleToResend(true);
          removeStorageItem(FORGOT_TIMER_KEY);
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [resetSent, ableToResend]);

  const handleForgotPassword = useCallback(
    async (e) => {
      if (e) e.preventDefault();
      setLoading(true);
      try {
        const response = await forgotPasswordApiCall(email);
        if (response.success) {
          toast.success(
            response.message || "Reset link sent if account exists."
          );
          const expiresAt = Date.now() + 60000;
          setJsonStorage(FORGOT_TIMER_KEY, { email, expiresAt });
          setResetSent(true);
          setAbleToResend(false);
          setAbleToResendTimer(60);
        } else {
          toast.error(
            response.error || response.message || "Failed to send reset link"
          );
        }
      } catch (error) {
        toast.error(error?.message || "Failed to send reset link");
      } finally {
        setLoading(false);
      }
    },
    [email]
  );

  return {
    email,
    setEmail,
    resetSent,
    loading,
    ableToResend,
    ableToResendTimer,
    handleForgotPassword,
  };
}

export function useResetPassword() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  useEffect(() => {
    const emailParam = searchParams.get("email");
    const tokenParam = searchParams.get("token");
    if (emailParam) setEmail(emailParam);
    if (tokenParam) setToken(tokenParam);
  }, [searchParams]);

  const handleResetPassword = useCallback(
    async (e) => {
      if (e) e.preventDefault();
      setLoading(true);
      try {
        const response = await resetPasswordApiCall(
          email,
          token,
          newPassword,
          confirmPassword
        );
        if (response.success) {
          toast.success(response.message || "Password reset successful!");
          setResetSuccess(true);
        } else {
          toast.error(
            response.error || response.message || "Failed to reset password"
          );
        }
      } catch (error) {
        toast.error(error?.message || "Failed to reset password");
      } finally {
        setLoading(false);
      }
    },
    [confirmPassword, email, newPassword, token]
  );

  return {
    email,
    setEmail,
    token,
    setToken,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    showNewPassword,
    toggleShowNewPassword: () => setShowNewPassword((v) => !v),
    showConfirmPassword,
    toggleShowConfirmPassword: () => setShowConfirmPassword((v) => !v),
    loading,
    resetSuccess,
    handleResetPassword,
  };
}

export function useVerifyEmail() {
  const [status, setStatus] = useState("verifying");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const searchParams = useSearchParams();

  useEffect(() => {
    const token = searchParams.get("token");
    const emailParam = searchParams.get("email");

    if (emailParam) setEmail(emailParam);

    if (!token || !emailParam) {
      setStatus("error");
      setMessage("Invalid or missing verification link parameters.");
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const response = await verifyEmailApiCall(token, emailParam);
        if (cancelled) return;
        if (response.success) {
          setStatus("success");
          setMessage(
            response.message || "Your email has been verified successfully."
          );
        } else {
          setStatus("error");
          setMessage(
            response.message || "Verification link is invalid or expired."
          );
        }
      } catch (error) {
        if (cancelled) return;
        setStatus("error");
        setMessage(error?.message || "An error occurred during verification.");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  return { status, message, email };
}

export function useUnreadNotificationCount() {
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await getNotifications(1, 1);
        if (
          !cancelled &&
          response?.success &&
          response.data?.unreadCount !== undefined
        ) {
          setUnreadCount(response.data.unreadCount);
        }
      } catch {
        // Non-blocking
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return unreadCount;
}

export function useNavUser() {
  const router = useRouter();
  const unreadCount = useUnreadNotificationCount();
  const { clearAuth } = useAuthStore();

  const logout = useCallback(() => {
    clearAuthSession();
    clearAuth();
    router.push("/login");
  }, [clearAuth, router]);

  return { unreadCount, logout };
}
