"use client";

import { useParams } from "next/navigation";
import { SunMode } from "@/components/SunMode";
import { Shell } from "@/components/Chrome";
import Link from "next/link";
import { useApp } from "@/context/AppProviders";

export default function SunPage() {
  const { id } = useParams<{ id: string }>();
  const { session } = useApp();
  const race = session.races.find((r) => r.id === id);
  if (!race) {
    return (
      <Shell>
        <Link href="/session">Overview</Link>
      </Shell>
    );
  }
  return <SunMode race={race} />;
}
