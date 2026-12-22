import React, { Suspense } from "react";
import { DashboardClient } from "@/components/DashboardClient";

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-slate-400">Loading dashboard...</div>
      }
    >
      <DashboardClient />
    </Suspense>
  );
}
