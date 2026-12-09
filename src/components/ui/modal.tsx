"use client";
import { useEffect } from "react";
import { cn } from "@/lib/utils";

export function Modal({ open, onClose, title, children, className }: { open: boolean; onClose: () => void; title?: string; children: React.ReactNode; className?: string }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/30" onClick={onClose} />
      <div className={cn("relative w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl", className)}>
        {title && <div className="border-b border-slate-100 px-6 py-4"><h3 className="text-base font-semibold text-slate-900">{title}</h3></div>}
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}
