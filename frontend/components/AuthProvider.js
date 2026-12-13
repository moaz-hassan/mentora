"use client";

import { useAuthBootstrap } from "@/hooks/auth/useAuthFlows";

export default function AuthProvider({ children }) {
  useAuthBootstrap();
  return <>{children}</>;
}
