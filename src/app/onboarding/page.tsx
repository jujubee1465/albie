"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Brandmark, Shell } from "@/components/Chrome";
import { ThemeToggle } from "@/components/Chrome";
import { Footnote } from "@/components/Chrome";
import { useApp } from "@/context/AppProviders";

const STEPS = [
  {
    title: "Where you’re racing",
    body: "Venue, time, boat. Albie forecasts that course, not generic weather.",
  },
  {
    title: "The calls that matter",
    body: "Per race: puff bias, shift regime, favored tack. Sun Mode is the big-type, on-water view of those three.",
  },
  {
    title: "You close the loop",
    body: "After racing, a 30-second log. Albie is built to learn the venue.",
  },
];

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const router = useRouter();
  const { withLoad } = useApp();
  const last = step === STEPS.length - 1;

  return (
    <Shell>
      <header className="mb-10 flex items-center justify-between">
        <Brandmark />
        <ThemeToggle />
      </header>
      <p className="mb-2 text-xs font-600 tracking-widest text-[var(--ink-dim)] uppercase">
        {step + 1} / 3
      </p>
      <div className="mb-6 flex gap-2">
        {STEPS.map((_, i) => (
          <span
            key={i}
            className="h-1.5 flex-1 rounded-full"
            style={{ background: i <= step ? "var(--gold)" : "var(--line)" }}
          />
        ))}
      </div>
      <div className="card p-6 md:p-10">
        <div className="text-sm font-700 text-[var(--gold)]">Step {step + 1}</div>
        <h1 className="mt-2 text-3xl font-800 tracking-tight md:text-5xl">{STEPS[step].title}</h1>
        <p className="mt-4 text-[var(--ink)] md:text-lg">{STEPS[step].body}</p>
      </div>
      <div className="mt-6 flex gap-3">
        {step > 0 && (
          <button type="button" className="ghost" onClick={() => setStep((s) => s - 1)}>
            Back
          </button>
        )}
        <button
          type="button"
          className="cta"
          onClick={() => {
            if (last) {
              void withLoad("Opening intake…", () => router.push("/intake"));
            } else setStep((s) => s + 1);
          }}
        >
          {last ? "Continue" : "Next"}
        </button>
      </div>
      {last && <Footnote />}
    </Shell>
  );
}
