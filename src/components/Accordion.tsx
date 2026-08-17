"use client";

import { useState } from "react";

export function Accordion({
  title,
  defaultOpen,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <div className="card mb-2.5 overflow-hidden">
      <button
        type="button"
        className="flex w-full items-center justify-between px-[18px] py-3.5 text-left text-[14px] font-600"
        onClick={() => setOpen((o) => !o)}
      >
        {title}
        <span className={`text-[var(--ink-dim)] transition ${open ? "rotate-90" : ""}`}>›</span>
      </button>
      {open && <div className="px-[18px] pb-4 text-[13.5px] leading-relaxed text-[var(--ink)]">{children}</div>}
    </div>
  );
}
