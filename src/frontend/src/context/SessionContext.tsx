import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useActor } from "../hooks/useActor";

interface SessionContextValue {
  sessionId: string;
}

const SessionContext = createContext<SessionContextValue>({ sessionId: "" });

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [sessionId, setSessionId] = useState<string>("");
  const { actor, isFetching } = useActor();
  const initialized = useRef(false);

  useEffect(() => {
    if (!actor || isFetching || initialized.current) return;
    initialized.current = true;
    actor
      .createSession()
      .then((id) => {
        setSessionId(id);
      })
      .catch(() => {
        setSessionId(`local-${Date.now()}`);
      });
  }, [actor, isFetching]);

  return (
    <SessionContext.Provider value={{ sessionId }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  return useContext(SessionContext);
}
