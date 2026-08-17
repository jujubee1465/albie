"use client";

import { useParams } from "next/navigation";
import { SunMode } from "@/components/SunMode";
import { SESSION } from "@/lib/seed";
import { Shell } from "@/components/Chrome";
import Link from "next/link";

export default function SunPage() {
  const { id } = useParams<{ id: string }>();
  const race = SESSION.races.find((r) => r.id === id);
  if (!race) {
    return (
      <Shell>
        <Link href="/session">Overview</Link>
      </Shell>
    );
  }
  return <SunMode race={race} />;
}
