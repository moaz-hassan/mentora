"use client";

import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { changePassword } from "@/lib/apiCalls/auth/security.apiCall";
import resendVerificationApiCall from "@/lib/apiCalls/auth/resendVerification.apiCall";

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z
      .string()
      .min(8, "Password must be at least 8 characters"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export function useSecuritySettings(user) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const form = useForm({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSubmit = useCallback(
    async (data) => {
      setIsLoading(true);
      try {
        const res = await changePassword({
          currentPassword: data.currentPassword,
          newPassword: data.newPassword,
        });
        if (res?.success) {
          toast({
            title: "Password updated",
            description: "Your password has been changed successfully.",
          });
          form.reset();
        } else {
          toast({
            title: "Error",
            description: res?.message || "Failed to update password.",
            variant: "destructive",
          });
        }
      } finally {
        setIsLoading(false);
      }
    },
    [form, toast]
  );

  const handleResendVerification = useCallback(async () => {
    setIsVerifying(true);
    try {
      const res = await resendVerificationApiCall(user?.email);
      if (res?.success) {
        toast({
          title: "Email sent",
          description: "Verification email has been sent to your inbox.",
        });
      } else {
        toast({
          title: "Error",
          description: res?.message || "Failed to send email.",
          variant: "destructive",
        });
      }
    } finally {
      setIsVerifying(false);
    }
  }, [toast, user?.email]);

  return { form, isLoading, isVerifying, onSubmit, handleResendVerification };
}
