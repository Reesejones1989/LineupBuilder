import { useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import type { Lineup, Position, Player } from "../data/types";

interface Props {
  lineup: Lineup;
  mode: "offense" | "defense" | "both";
  players: Player[];
  setLineup: React.Dispatch<React.SetStateAction<Lineup>>;
  removeFromField: (pos: Position) => void;
  addPlayer: (player: Player) => void;
}

/* =========================
   POSITIONS
========================= */
const ALL_POSITIONS: Position[] = [
  "QB", "RB", "X", "Y", "Z", "A",
  "MLB", "CB1", "CB2", "Nickel", "Dime", "Saf1", "Saf2"
];

/* =========================
   FIELD MAP
========================= */
function getPosition(pos: Position) {
  const map: Record<Position, { top: number; left: number }> = {
    QB: { top: 70, left: 50 },
    RB: { top: 80, left: 60 },

    X: { top: 55, left: 10 },
    Z: { top: 55, left: 90 },
    Y: { top: 60, left: 65 },
    A: { top: 60, left: 35 },

    MLB: { top: 40, left: 50 },
    CB1: { top: 30, left: 10 },
    CB2: { top: 30, left: 90 },
    Nickel: { top: 35, left: 25 },
    Dime: { top: 35, left: 75 },
    Saf1: { top: 15, left: 35 },
    Saf2: { top: 15, left: 65 }
  };

  return map[pos];
}

/* =========================
   MAIN FIELD
========================= */
export default function Field({
  lineup,
  mode,
  players,
  setLineup,
  removeFromField,
  addPlayer
}: Props) {
  const [activePosition, setActivePosition] = useState<Position | null>(null);
  const [newName, setNewName] = useState("");

  /* =========================
     ASSIGN PLAYER
  ========================= */
  const assignPlayer = (player: Player) => {
    if (!activePosition) return;

    setLineup(prev => ({
      ...prev,
      [activePosition]: player
    }));

    setActivePosition(null);
  };

  /* =========================
     ADD NEW PLAYER + ASSIGN
  ========================= */
  const handleCreatePlayer = () => {
    if (!newName || !activePosition) return;

    const newPlayer: Player = {
      id: crypto.randomUUID(),
      name: newName,
      number: "",
      position: activePosition
    };

    addPlayer(newPlayer);

    setLineup(prev => ({
      ...prev,
      [activePosition]: newPlayer
    }));

    setNewName("");
    setActivePosition(null);
  };

  return (
    <div className="field">

      {/* 🧠 PLAYER SELECTOR PANEL */}
      {activePosition && (
        <div className="player-modal">
          <h3>Select Player for {activePosition}</h3>

          {/* EXISTING PLAYERS */}
          <div className="player-list">
            {players.map(p => (
              <div key={p.id}>
                <button onClick={() => assignPlayer(p)}>
                  {p.name} ({p.position})
                </button>
              </div>
            ))}
          </div>

          {/* ADD NEW */}
          <div style={{ marginTop: "10px" }}>
            <input
              placeholder="New Player Name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />

            <button onClick={handleCreatePlayer}>
              ➕ Add & Assign
            </button>
          </div>

          <button onClick={() => setActivePosition(null)}>
            Cancel
          </button>
        </div>
      )}

      {/* POSITIONS */}
      {ALL_POSITIONS.map((pos) => {
        const isOffense = ["QB", "RB", "X", "Y", "Z", "A"].includes(pos);
        const isDefense = !isOffense;

        const hidden =
          mode === "offense"
            ? isDefense
            : mode === "defense"
            ? isOffense
            : false;

        const { setNodeRef } = useDroppable({ id: pos });
        const player = lineup[pos];

        return (
          <div
            key={pos}
            ref={setNodeRef}
            className={`slot ${hidden ? "hidden-slot" : ""}`}
            style={{
              position: "absolute",
              top: `${getPosition(pos).top}%`,
              left: `${getPosition(pos).left}%`,
              transform: "translate(-50%, -50%)"
            }}
          >
            <div className="square">

              {/* TOP */}
              <div className="top">
                {!player ? (
                  <button onClick={() => setActivePosition(pos)}>+</button>
                ) : (
                  <div onClick={() => removeFromField(pos)}>
                    {player.name}
                  </div>
                )}
              </div>

              {/* BOTTOM */}
              <div className="bottom">{pos}</div>

            </div>
          </div>
        );
      })}
    </div>
  );
}