"use client";

import * as React from "react";

import { useSimulatorStore } from "@/stores/simulator-store";
import { OutflowControls } from "./outflow-controls";
import { ComplianceWarnings } from "./compliance-warnings";
import { SimulatorProjection } from "./simulator-projection";
import { SimulatorMetrics } from "./simulator-metrics";

export function SimulatorPanel() {
  const result = useSimulatorStore((s) => s.result);
  const isRunning = useSimulatorStore((s) => s.isRunning);
  const run = useSimulatorStore((s) => s.run);

  // Projection initiale au montage.
  React.useEffect(() => {
    if (!result && !isRunning) run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6">
        <OutflowControls />
        <ComplianceWarnings />
      </div>
      <div className="space-y-6 lg:col-span-2">
        <SimulatorProjection />
        <SimulatorMetrics />
      </div>
    </div>
  );
}
