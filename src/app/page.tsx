"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useStore } from "@/lib/store";

export default function Home() {
  const { s } = useStore();
  const router = useRouter();
  useEffect(() => { router.replace(s.session ? "/dashboard" : "/login"); }, [s.session, router]);
  return null;
}
