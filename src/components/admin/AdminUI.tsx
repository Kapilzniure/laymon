import { cn } from "@/lib/utils";
import type { HTMLAttributes, ReactNode } from "react";

export function AdminCard({ children, className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-xl border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] shadow-[0_1px_3px_rgba(0,0,0,0.12)] overflow-x-auto overflow-y-hidden",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export type BadgeVariant = "neutral" | "success" | "warning" | "danger" | "info" | "accent";

const badgeStyles: Record<BadgeVariant, string> = {
  neutral:
    "border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] text-[hsl(var(--admin-text-secondary))]",
  success:
    "border border-[hsl(var(--admin-success)/0.3)] bg-[hsl(var(--admin-success-soft))] text-[hsl(var(--admin-success))]",
  warning:
    "border border-[hsl(var(--admin-warning)/0.3)] bg-[hsl(var(--admin-warning-soft))] text-[hsl(var(--admin-warning))]",
  danger:
    "border border-[hsl(var(--admin-danger)/0.3)] bg-[hsl(var(--admin-danger-soft))] text-[hsl(var(--admin-danger))]",
  info: "border border-[hsl(var(--admin-info)/0.3)] bg-[hsl(var(--admin-info-soft))] text-[hsl(var(--admin-info))]",
  accent:
    "border border-[hsl(var(--admin-accent)/0.28)] bg-[hsl(var(--admin-accent-soft))] text-[hsl(var(--admin-accent))]",
};

export function AdminBadge({
  children,
  variant = "neutral",
  className,
}: {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2.5 py-0.5 text-[11.5px] font-semibold tracking-tight",
        badgeStyles[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

type DotColor = "success" | "warning" | "danger" | "info" | "neutral" | "accent";
const dotColors: Record<DotColor, string> = {
  success: "bg-[hsl(var(--admin-success))]",
  warning: "bg-[hsl(var(--admin-warning))]",
  danger: "bg-[hsl(var(--admin-danger))]",
  info: "bg-[hsl(var(--admin-info))]",
  neutral: "bg-[hsl(var(--admin-text-tertiary))]",
  accent: "bg-[hsl(var(--admin-accent))]",
};

export function StatusDot({ color = "neutral", pulse }: { color?: DotColor; pulse?: boolean }) {
  return (
    <span className="relative flex h-2.5 w-2.5 shrink-0">
      {pulse && (
        <span
          className={cn(
            "absolute inline-flex h-full w-full animate-ping rounded-full opacity-60",
            dotColors[color],
          )}
        />
      )}
      <span className={cn("relative inline-flex h-2.5 w-2.5 rounded-full", dotColors[color])} />
    </span>
  );
}

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
const btnStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-[hsl(var(--admin-accent))] text-[hsl(var(--admin-accent-fg))] hover:bg-[hsl(var(--admin-accent-hover))] shadow-sm",
  secondary:
    "border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] text-[hsl(var(--admin-text))] hover:border-[hsl(var(--admin-border-hover))] hover:bg-[hsl(var(--admin-surface-3))]",
  ghost:
    "text-[hsl(var(--admin-text-secondary))] hover:bg-[hsl(var(--admin-surface-2))] hover:text-[hsl(var(--admin-text))]",
  danger:
    "border border-[hsl(var(--admin-danger)/0.3)] bg-[hsl(var(--admin-danger-soft))] text-[hsl(var(--admin-danger))] hover:bg-[hsl(var(--admin-danger)/0.22)]",
};

export function AdminButton({
  children,
  variant = "secondary",
  className,
  onClick,
  type = "button",
  disabled,
}: {
  children: ReactNode;
  variant?: ButtonVariant;
  className?: string;
  onClick?: (e?: React.MouseEvent) => void;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-[13.5px] font-semibold transition-colors active:scale-[0.99] disabled:opacity-40",
        btnStyles[variant],
        className,
      )}
    >
      {children}
    </button>
  );
}

export function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5">
      <div>
        <h2 className="text-[16px] font-semibold tracking-tight text-[hsl(var(--admin-text))]">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-0.5 text-[12.5px] text-[hsl(var(--admin-text-secondary))]">
            {subtitle}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

export function AdminEmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-14 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[hsl(var(--admin-surface-2))]">
        <Icon className="h-5 w-5 text-[hsl(var(--admin-text-secondary))]" strokeWidth={1.6} />
      </div>
      <h3 className="text-[15px] font-semibold text-[hsl(var(--admin-text))]">{title}</h3>
      <p className="mt-1 max-w-xs text-[13.5px] text-[hsl(var(--admin-text-secondary))]">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function TableHeader({ children }: { children: ReactNode }) {
  return (
    <thead className="bg-[hsl(var(--admin-surface-2)/0.65)]">
      <tr className="border-b border-[hsl(var(--admin-border))]">{children}</tr>
    </thead>
  );
}

export function Th({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <th
      className={cn(
        "px-4 py-3.5 text-left text-[11.5px] font-semibold uppercase tracking-wider text-[hsl(var(--admin-text-secondary))]",
        className,
      )}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  className,
  onClick,
  colSpan,
}: {
  children?: ReactNode;
  className?: string;
  onClick?: () => void;
  colSpan?: number;
}) {
  return (
    <td
      colSpan={colSpan}
      onClick={onClick}
      className={cn("px-4 py-3.5 text-[13.5px] text-[hsl(var(--admin-text))]", className)}
    >
      {children}
    </td>
  );
}

export function Tr({
  children,
  className,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <tr
      onClick={onClick}
      className={cn(
        "border-b border-[hsl(var(--admin-border)/0.6)] transition-colors hover:bg-[hsl(var(--admin-surface-2))]",
        onClick && "cursor-pointer",
        className,
      )}
    >
      {children}
    </tr>
  );
}

export function Sparkline({
  data = [0, 0],
  color = "hsl(var(--admin-accent))",
  width = 88,
  height = 24,
}: {
  data?: number[];
  color?: string;
  width?: number;
  height?: number;
}) {
  const safeData = Array.isArray(data) && data.length > 1 ? data : [0, 1];
  const max = Math.max(...safeData);
  const min = Math.min(...safeData);
  const range = max - min || 1;
  const points = safeData
    .map((v, i) => {
      const x = (i / (safeData.length - 1)) * width;
      const y = height - ((v - min) / range) * height;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg width={width} height={height} className="overflow-visible">
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Avatar({ name, src, size = 34 }: { name: string; src?: string; size?: number }) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        style={{ width: size, height: size }}
        className="shrink-0 rounded-full object-cover bg-white"
      />
    );
  }
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  return (
    <span
      style={{ width: size, height: size }}
      className="inline-flex shrink-0 items-center justify-center rounded-full border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-accent-soft))] text-[11px] font-bold text-[hsl(var(--admin-accent))]"
    >
      {initials || "LM"}
    </span>
  );
}
