import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return <img src="/bmc.png" alt="Brihanmumbai Municipal Corporation" className={cn("h-10 w-10 rounded-full object-cover", className)} />;
}

export function Logo({ collapsed, className }: { collapsed?: boolean; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <LogoMark />
      {!collapsed && (
        <div className="leading-tight">
          <p className="font-display text-[15px] font-extrabold tracking-tight">BMC</p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-subtle">Education · Demo</p>
        </div>
      )}
    </div>
  );
}
