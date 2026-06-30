import Link from "next/link";
import { SparklesIcon } from "lucide-react";

type AuthScreenProps = {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

export function AuthScreen({ title, subtitle, children, footer }: AuthScreenProps) {
  return (
    <div className="dashboard-gradient flex min-h-dvh flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <Link
          href="/"
          className="mb-6 flex items-center justify-center gap-2.5"
        >
          <span className="flex size-10 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-chart-4 text-primary-foreground shadow-sm shadow-primary/30">
            <SparklesIcon className="size-5" />
          </span>
          <span className="font-heading text-xl font-semibold tracking-tight">
            Dolce Oliv
          </span>
        </Link>

        <div className="rounded-2xl border border-border/60 bg-card/80 p-6 shadow-sm backdrop-blur-sm sm:p-7">
          <div className="mb-5 text-center">
            <h1 className="font-heading text-2xl font-semibold tracking-tight">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
            ) : null}
          </div>

          {children}
        </div>

        {footer ? (
          <p className="mt-5 text-center text-sm text-muted-foreground">{footer}</p>
        ) : null}
      </div>
    </div>
  );
}
