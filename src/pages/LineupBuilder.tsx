import { useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  DndContext,
  DragOverlay,
  closestCenter,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  PointerSensor,
  TouchSensor
} from "@dnd-kit/core";
import type { DragEndEvent, DragStartEvent } from "@dnd-kit/core";
import type { Player, Lineup, Position } from "../data/types";
import { ALL_POSITIONS } from "../data/positions";

import { useRoster } from "../context/RosterContext";
import Field from "../components/Field";

import * as htmlToImage from "html-to-image";

type DragSource =
  | { type: "roster"; player: Player }
  | { type: "field"; player: Player; position: Position };

const ROSTER_DROPZONE_ID = "roster-dropzone";

/* =========================
   🧍 DRAGGABLE ROSTER CARD
========================= */
function RosterPlayerCard({
  player,
  onRemove
}: {
  player: Player;
  onRemove: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: player.id,
    data: { type: "roster", player } as DragSource
  });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={`player-card draggable-touch ${isDragging ? "dragging" : ""}`}
    >
      <span className="player-card-info">
        <strong>{player.name}</strong>
        {player.number && <span className="player-number">#{player.number}</span>}
        {player.position && <span className="player-position">{player.position}</span>}
      </span>
      <button
        type="button"
        className="remove-chip"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={() => onRemove(player.id)}
        aria-label={`Remove ${player.name}`}
      >
        ×
      </button>
    </div>
  );
}

/* =========================
   📥 ROSTER DROP ZONE
   (drag a field player back here to unassign them)
========================= */
function RosterDropZone({ children }: { children: ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: ROSTER_DROPZONE_ID });

  return (
    <div
      ref={setNodeRef}
      className={`roster no-print ${isOver ? "roster-over" : ""}`}
    >
      {children}
    </div>
  );
}

/* =========================
   🧠 MAIN COMPONENT
========================= */
export default function LineupBuilder() {
  const { players, addPlayer, removePlayer } = useRoster();

  const [mode, setMode] = useState<"offense" | "defense" | "both">("offense");
  const [lineup, setLineup] = useState<Lineup>({});
  const [activeDrag, setActiveDrag] = useState<DragSource | null>(null);

  const fieldRef = useRef<HTMLDivElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 150, tolerance: 6 }
    })
  );

  /* =========================
     🧹 REMOVE A PLAYER FROM WHICHEVER SLOT(S) THEY OCCUPY
  ========================= */
  const clearPlayerFromLineup = (playerId: string, updated: Lineup) => {
    (Object.keys(updated) as Position[]).forEach((pos) => {
      if (updated[pos]?.id === playerId) delete updated[pos];
    });
  };

  /* =========================
     ✅ ASSIGN A PLAYER TO A POSITION
     (used by both drag-and-drop and the click-to-assign modal)
  ========================= */
  const assignToPosition = (player: Player, pos: Position) => {
    setLineup((prev) => {
      const updated = { ...prev };
      clearPlayerFromLineup(player.id, updated);
      updated[pos] = player;
      return updated;
    });
  };

  /* =========================
     ❌ REMOVE FROM FIELD
  ========================= */
  const removeFromField = (position: Position) => {
    setLineup((prev) => {
      const updated = { ...prev };
      delete updated[position];
      return updated;
    });
  };

  /* =========================
     🗑️ REMOVE A PLAYER ENTIRELY (roster + any field slot)
  ========================= */
  const removePlayerEverywhere = (id: string) => {
    setLineup((prev) => {
      const updated = { ...prev };
      clearPlayerFromLineup(id, updated);
      return updated;
    });
    removePlayer(id);
  };

  /* =========================
     🖱️ DRAG HANDLERS
  ========================= */
  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as DragSource | undefined;
    if (data) setActiveDrag(data);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    const data = active.data.current as DragSource | undefined;
    setActiveDrag(null);

    if (!data || !over) return;

    const overId = String(over.id);

    // Dropped back onto the roster panel -> unassign from the field
    if (overId === ROSTER_DROPZONE_ID) {
      if (data.type === "field") removeFromField(data.position);
      return;
    }

    // Dropped onto a position slot -> assign (replacing whoever was there)
    if ((ALL_POSITIONS as string[]).includes(overId)) {
      assignToPosition(data.player, overId as Position);
    }
  };

  const handleDragCancel = () => setActiveDrag(null);

  /* =========================
     💾 SAVE JSON
  ========================= */
  const handleSaveJSON = () => {
    const blob = new Blob([JSON.stringify(lineup, null, 2)], {
      type: "application/json"
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "lineup.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  /* =========================
     📂 LOAD JSON
  ========================= */
  const handleLoadJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string) as Lineup;
        setLineup(parsed);
      } catch {
        alert("That file doesn't look like a valid lineup JSON.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  /* =========================
     📸 EXPORT PNG
  ========================= */
  const handleExportPNG = async () => {
    if (!fieldRef.current) return;

    const dataUrl = await htmlToImage.toPng(fieldRef.current);

    const link = document.createElement("a");
    link.download = "lineup.png";
    link.href = dataUrl;
    link.click();
  };

  return (
    <div className="page">
      {/* 🔘 CONTROLS */}
      <div className="controls-bar">
        <div className="mode-buttons">
          <button
            className={mode === "offense" ? "active" : ""}
            onClick={() => setMode("offense")}
          >
            Offense
          </button>
          <button
            className={mode === "defense" ? "active" : ""}
            onClick={() => setMode("defense")}
          >
            Defense
          </button>
          <button
            className={mode === "both" ? "active" : ""}
            onClick={() => setMode("both")}
          >
            Both
          </button>
        </div>

        <div className="io-buttons">
          <button onClick={handleSaveJSON}>💾 Save</button>

          <label className="load-label">
            📂 Load
            <input
              type="file"
              accept="application/json"
              onChange={handleLoadJSON}
              style={{ display: "none" }}
            />
          </label>

          <button onClick={handleExportPNG}>📸 Export PNG</button>
        </div>
      </div>

      <p className="dnd-hint no-print">
        Drag a player from the roster onto a position, drag between positions to
        move them, or drag a player off the field back onto the roster to
        unassign them.
      </p>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        {/* 🧍 ROSTER */}
        <RosterDropZone>
          {players.length === 0 ? (
            <p className="roster-empty">
              No players yet — add some on the Roster page.
            </p>
          ) : (
            players.map((p) => (
              <RosterPlayerCard
                key={p.id}
                player={p}
                onRemove={removePlayerEverywhere}
              />
            ))
          )}
        </RosterDropZone>

        {/* 🟩 FIELD (WRAPPED FOR IMAGE EXPORT) */}
        <div ref={fieldRef}>
          <Field
            lineup={lineup}
            mode={mode}
            players={players}
            assignToPosition={assignToPosition}
            removeFromField={removeFromField}
            addPlayer={addPlayer}
          />
        </div>

        <DragOverlay dropAnimation={{ duration: 150, easing: "ease" }}>
          {activeDrag ? (
            <div className="drag-overlay-card">{activeDrag.player.name}</div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
