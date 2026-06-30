import { Suspense } from "react";

import { SettingsPageContent } from "@/components/dashboard/settings-page-content";

export default function SettingsPage() {
  return (
    <Suspense fallback={null}>
      <SettingsPageContent />
    </Suspense>
  );
}
