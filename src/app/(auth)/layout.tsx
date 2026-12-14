"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { AuthLayout } from "@/components/AuthLayout";
import { useStore } from "@/lib/store";

export default function AuthGroupLayout({ children }: { children: ReactNode }) {
  const { s } = useStore();
  const router = useRouter();
  const pathname = usePathname();
  // Signed-in users skip the auth screens (verify-email navigates on its own).
  useEffect(() => {
    if (s.session && pathname !== "/verify-email") router.replace("/dashboard");
  }, [s.session, pathname, router]);
  return <AuthLayout>{children}</AuthLayout>;
}
