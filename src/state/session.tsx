import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import type { TravelMode } from "@/design/flow";
import type { Origin } from "@/services/geo";

// Mode and origin live for the current session only. Device location is never persisted (PLAN §11).
type SessionValue = {
  mode: TravelMode;
  setMode: (mode: TravelMode) => void;
  origin: Origin | null;
  setOrigin: (origin: Origin | null) => void;
};

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<TravelMode>("bike");
  const [origin, setOrigin] = useState<Origin | null>(null);
  const value = useMemo(() => ({ mode, setMode, origin, setOrigin }), [mode, origin]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession must be used inside SessionProvider");
  return value;
}
