import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import type { Player } from "../data/types";

interface RosterContextType {
  players: Player[];
  addPlayer: (player: Player) => void;
  removePlayer: (id: string) => void;
}

const RosterContext = createContext<RosterContextType | undefined>(undefined);

export function RosterProvider({ children }: { children: ReactNode }) {
  const [players, setPlayers] = useState<Player[]>([]);

  const addPlayer = (player: Player) => {
    setPlayers((prev) => [...prev, player]);
  };

  const removePlayer = (id: string) => {
    setPlayers((prev) => prev.filter(p => p.id !== id));
  };

  return (
    <RosterContext.Provider value={{ players, addPlayer, removePlayer }}>
      {children}
    </RosterContext.Provider>
  );
}

export function useRoster() {
  const context = useContext(RosterContext);
  if (!context) throw new Error("useRoster must be used within provider");
  return context;
}