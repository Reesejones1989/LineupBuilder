import { useState } from "react";
import { useDroppable, useDraggable } from "@dnd-kit/core";
import type { Lineup, Position, Player } from "../data/types";
import { ALL_POSITIONS, OFFENSE } from "../data/positions";

interface Props {
  lineup: Lineup;
  mode: "offense" | "defense" | "both";
  players: Player[];
  assignToPosition: (player: Player, pos: Position) => void;
  removeFromField: (pos: Position) => void;
  addPlayer: (player: Player) => void;
}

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
   YARD LINE LAYOUT (purely decorative)
   Field runs top -> bottom: end zone, 10 x 8%-yard segments, end zone
========================= */
const YARD_MARKERS: { top: number; label: string | null; goal?: boolean }[] = [
  { top: 10, label: null, goal: true },
  { top: 18, label: "10" },
  { top: 26, label: "20" },
  { top: 34, label: "30" },
  { top: 42, label: "40" },
  { top: 50, label: "50" },
  { top: 58, label: "40" },
  { top: 66, label: "30" },
  { top: 74, label: "20" },
  { top: 82, label: "10" },
  { top: 90, label: null, goal: true }
];

/* =========================
   DECORATIVE FIELD MARKINGS
========================= */
function FieldMarkings() {
  return (
    <div className="field-markings" aria-hidden="true">
      {/* END ZONES */}
      <div className="end-zone end-zone-top">
        <span>END ZONE</span>
      </div>
      <div className="end-zone end-zone-bottom">
        <span>END ZONE</span>
      </div>

      {/* YARD LINES, NUMBERS & HASH MARKS */}
      {YARD_MARKERS.map((m) => (
        <div
          key={m.top}
          className={`yard-line ${m.goal ? "goal-line" : ""}`}
          style={{ top: `${m.top}%` }}
        >
          {m.label && (
            <>
              <span className="yard-number yard-number-left">{m.label}</span>
              <span className="yard-number yard-number-right">{m.label}</span>
            </>
          )}
          {!m.goal && (
            <>
              <span className="hash-mark hash-mark-left" />
              <span className="hash-mark hash-mark-right" />
            </>
          )}
        </div>
      ))}

      {/* MIDFIELD LOGO */}
      <div className="midfield-logo">🏈</div>
    </div>
  );
}

/* =========================
   PLAYER CHIP (draggable, already on the field)
========================= */
function FieldPlayerChip({
  player,
  position
}: {
  player: Player;
  position: Position;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: player.id,
    data: { type: "field", position, player }
  });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={`field-player draggable-touch ${isDragging ? "dragging" : ""}`}
      title={`Drag to move ${player.name}`}
    >
      {player.name}
    </div>
  );
}

/* =========================
   ONE POSITION SLOT (droppable)
========================= */
function FieldSlot({
  pos,
  player,
  hidden,
  onOpenAssign,
  onRemove
}: {
  pos: Position;
  player?: Player;
  hidden: boolean;
  onOpenAssign: (pos: Position) => void;
  onRemove: (pos: Position) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: pos });
  const { top, left } = getPosition(pos);

  return (
    <div
      ref={setNodeRef}
      className={`slot ${hidden ? "hidden-slot" : ""} ${isOver ? "slot-over" : ""}`}
      style={{
        position: "absolute",
        top: `${top}%`,
        left: `${left}%`,
        transform: "translate(-50%, -50%)"
      }}
    >
      <div className="square">
        {/* TOP */}
        <div className="top">
          {!player ? (
            <button
              type="button"
              className="assign-btn"
              onClick={() => onOpenAssign(pos)}
            >
              +
            </button>
          ) : (
            <div className="field-player-wrap">
              <FieldPlayerChip player={player} position={pos} />
              <button
                type="button"
                className="remove-chip"
                onClick={() => onRemove(pos)}
                aria-label={`Remove ${player.name} from ${pos}`}
              >
                ×
              </button>
            </div>
          )}
        </div>

        {/* BOTTOM */}
        <div className="bottom">{pos}</div>
      </div>
    </div>
  );
}

/* =========================
   MAIN FIELD
========================= */
export default function Field({
  lineup,
  mode,
  players,
  assignToPosition,
  removeFromField,
  addPlayer
}: Props) {
  const [activePosition, setActivePosition] = useState<Position | null>(null);
  const [newName, setNewName] = useState("");

  /* =========================
     ASSIGN PLAYER (click-to-assign fallback for the "+" button)
  ========================= */
  const assignPlayer = (player: Player) => {
    if (!activePosition) return;
    assignToPosition(player, activePosition);
    setActivePosition(null);
  };

  /* =========================
     ADD NEW PLAYER + ASSIGN
  ========================= */
  const handleCreatePlayer = () => {
    if (!newName.trim() || !activePosition) return;

    const newPlayer: Player = {
      id: crypto.randomUUID(),
      name: newName.trim(),
      number: "",
      position: activePosition
    };

    addPlayer(newPlayer);
    assignToPosition(newPlayer, activePosition);

    setNewName("");
    setActivePosition(null);
  };

  return (
    <div className="field">
      <FieldMarkings />

      {/* 🧠 PLAYER SELECTOR PANEL */}
      {activePosition && (
        <div className="player-modal">
          <h3>Select Player for {activePosition}</h3>

          {/* EXISTING PLAYERS */}
          <div className="player-list">
            {players.length === 0 && <p>No players in roster yet.</p>}
            {players.map((p) => (
              <div key={p.id}>
                <button onClick={() => assignPlayer(p)}>
                  {p.name} ({p.position || "—"})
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
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreatePlayer();
              }}
            />

            <button onClick={handleCreatePlayer}>➕ Add & Assign</button>
          </div>

          <button onClick={() => setActivePosition(null)}>Cancel</button>
        </div>
      )}

      {/* POSITIONS */}
      {ALL_POSITIONS.map((pos) => {
        const isOffense = OFFENSE.includes(pos);
        const isDefense = !isOffense;

        const hidden =
          mode === "offense"
            ? isDefense
            : mode === "defense"
            ? isOffense
            : false;

        return (
          <FieldSlot
            key={pos}
            pos={pos}
            player={lineup[pos]}
            hidden={hidden}
            onOpenAssign={setActivePosition}
            onRemove={removeFromField}
          />
        );
      })}
    </div>
  );
}
