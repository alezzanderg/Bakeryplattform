import { cn } from "@/lib/utils";

type DashboardPanelProps = {
  children: React.ReactNode;
  className?: string;
};

export function DashboardPanel({ children, className }: DashboardPanelProps) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-border/60 bg-card shadow-sm",
        className,
      )}
    >
      {children}
    </section>
  );
}

type DashboardPanelHeaderProps = {
  title: string;
  description?: string;
  action?: React.ReactNode;
};

export function DashboardPanelHeader({
  title,
  description,
  action,
}: DashboardPanelHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border/60 px-5 py-4">
      <div>
        <h3 className="font-heading text-base font-semibold">{title}</h3>
        {description ? (
          <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function DashboardPanelContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn("p-5", className)}>{children}</div>;
}
