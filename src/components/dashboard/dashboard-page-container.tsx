import { cn } from "@/lib/utils";

type DashboardPageContainerProps = {
  children: React.ReactNode;
  className?: string;
};

export function DashboardPageContainer({
  children,
  className,
}: DashboardPageContainerProps) {
  return (
    <div className={cn("mx-auto flex w-full max-w-6xl flex-col gap-8 pt-6 lg:pt-8", className)}>
      {children}
    </div>
  );
}
