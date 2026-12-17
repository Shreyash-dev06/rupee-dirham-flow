import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

import { DEFAULTS } from "./mock-data";

export type MeshState = {
  fxRate: number;
  nriSendAed: number;
  smbInvoiceInr: number;
  nettingOn: boolean;
  gmvGrowthPct: number;
  seasonalityWeight: number;
  invoiceLoaded: boolean;
  consentAccountAggregator: boolean;
  consentSoundbox: boolean;
  dismissedAlerts: string[];
  reviewedAlerts: string[];
};

const initialState: MeshState = {
  ...DEFAULTS,
  invoiceLoaded: false,
  consentAccountAggregator: true,
  consentSoundbox: true,
  dismissedAlerts: [],
  reviewedAlerts: [],
};

type MeshContextValue = {
  state: MeshState;
  update: (patch: Partial<MeshState>) => void;
};

const MeshContext = createContext<MeshContextValue | null>(null);

export function MeshProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<MeshState>(initialState);
  const update = useCallback(
    (patch: Partial<MeshState>) => setState((prev) => ({ ...prev, ...patch })),
    [],
  );
  const value = useMemo(() => ({ state, update }), [state, update]);
  return <MeshContext.Provider value={value}>{children}</MeshContext.Provider>;
}

export function useMesh(): MeshContextValue {
  const ctx = useContext(MeshContext);
  if (!ctx) throw new Error("useMesh must be used inside MeshProvider");
  return ctx;
}
