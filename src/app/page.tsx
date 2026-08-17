"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function SplashPage() {
  const router = useRouter();
  useEffect(() => {
    const t = setTimeout(() => router.push("/onboarding"), 1600);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black px-6">
      <span className="dot-pulse mb-5 h-3 w-3 rounded-full bg-[#ffc94d] shadow-[0_0_18px_rgba(255,201,77,0.8)]" />
      <h1 className="text-4xl font-800 tracking-[0.28em] text-[#ffc94d]">ALBIE</h1>
      <p className="mt-4 max-w-xs text-center text-[#ffc94d]">Race-day wind. What it will do. How to sail it.</p>
      <div className="load-bar mt-10 w-48">
        <i />
      </div>
    </div>
  );
}
