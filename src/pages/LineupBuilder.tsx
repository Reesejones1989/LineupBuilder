import { useState, useRef } from "react";
import { DndContext, useDraggable } from "@dnd-kit/core";
import type { Player, Lineup, Position } from "../data/types";

import { useRoster } from "../context/RosterContext";
import Field from "../components/Field";

import * as htmlToImage from "html-to-image";

/* =========================
   🧍 DRAGGABLE PLAYER
========================= */
function DraggablePlayer({ player }: { player: Player }) {
  const { attributes, listeners, setNodeRef } = useDraggable({
    id: player.id
  });

  return (
    <div ref={setNodeRef} {...listeners} {...attributes}>
      {player.name}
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

  const fieldRef = useRef<HTMLDivElement>(null);

  /* =========================
     ❌ REMOVE FROM FIELD
  ========================= */
  const removeFromField = (position: Position) => {
    setLineup(prev => {
      const updated = { ...prev };
      delete updated[position];
      return updated;
    });
  };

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
  };

  /* =========================
     📂 LOAD JSON
  ========================= */
  const handleLoadJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const parsed = JSON.parse(reader.result as string);
      setLineup(parsed);
    };
    reader.readAsText(file);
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

  /* =========================
     🧠 FORMATION PRESETS
  ========================= */


  return (
    <div className="page">

      {/* 🔘 CONTROLS */}
      <div style={{ marginBottom: "20px" }}>
        <button onClick={() => setMode("offense")}>Offense</button>
        <button onClick={() => setMode("defense")}>Defense</button>
        <button onClick={() => setMode("both")}>Both</button>

        <button onClick={handleSaveJSON}>💾 Save</button>

    <label style={{ marginLeft: "10px", cursor: "pointer" }}>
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

      <DndContext>

        {/* 🧍 ROSTER */}
        <div className="roster no-print">
          {players.map((p) => (
            <div key={p.id} className="player-card">
              <span>{p.name}</span>
              <button onClick={() => removePlayer(p.id)}>❌</button>
              <DraggablePlayer player={p} />
            </div>
          ))}
        </div>

        {/* 🟩 FIELD (WRAPPED FOR IMAGE EXPORT) */}
        <div ref={fieldRef}>
        <Field
    lineup={lineup}
    mode={mode}
    players={players}
    setLineup={setLineup}
    removeFromField={removeFromField}
    addPlayer={addPlayer}
/>
        </div>

      </DndContext>
    </div>
  );
}