"use client";

import { Printer } from "lucide-react";
import { buttonClass } from "./Button";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className={buttonClass("dark", "print:hidden")}>
      <Printer className="h-4 w-4" aria-hidden /> Print or save as PDF
    </button>
  );
}
