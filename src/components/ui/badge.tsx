import { cn } from "@/lib/utils";

const styles: Record<string, string> = {
  default: "bg-slate-100 text-slate-700",
  green: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/15",
  amber: "bg-amber-50 text-amber-700 ring-1 ring-amber-600/15",
  red: "bg-rose-50 text-rose-700 ring-1 ring-rose-600/15",
  blue: "bg-sky-50 text-sky-700 ring-1 ring-sky-600/15",
};

export function Badge({ children, tone = "default", className }: { children: React.ReactNode; tone?: keyof typeof styles; className?: string }) {
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium", styles[tone], className)}>{children}</span>;
}
