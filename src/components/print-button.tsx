"use client";

import { Printer } from "lucide-react";

export function PrintButton({ label, className = "btn-outline" }: { label: string; className?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className={`${className} cursor-pointer`}>
      <Printer className="h-4 w-4" />
      {label}
    </button>
  );
}
