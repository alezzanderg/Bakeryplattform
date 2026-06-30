"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

import { DashboardHeader } from "./dashboard-header";
import { DashboardSidebar } from "./dashboard-sidebar";
import { PendingInvitationsBanner } from "./pending-invitations-banner";

type DashboardShellProps = {
  children: React.ReactNode;
  header?: React.ReactNode;
  sidebar?: React.ReactNode;
  className?: string;
  navBadges?: Record<string, number>;
};

export function DashboardShell({
  children,
  header,
  sidebar,
  className,
  navBadges,
}: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className={cn("dashboard-gradient flex h-dvh overflow-hidden", className)}>
      {sidebar ?? (
        <DashboardSidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          navBadges={navBadges}
        />
      )}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {header ?? (
          <DashboardHeader onMenuClick={() => setSidebarOpen(true)} />
        )}

        <main className="min-h-0 flex-1 overflow-y-auto px-4 pb-8 lg:px-6 lg:pb-10">
          <PendingInvitationsBanner />
          {children}
        </main>
      </div>
    </div>
  );
}
