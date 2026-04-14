import { useState } from "react";
import { useRoster } from "../context/RosterContext";
import type { Player, Position } from "../data/types";

export default function RosterPage() {
  const { players, addPlayer, removePlayer } = useRoster();

  const [form, setForm] = useState({
    name: "",
    number: "",
    position: "" as Position
  });

  const [bulkInput, setBulkInput] = useState("");

  /* =========================
     ➕ SINGLE ADD
  ========================= */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name) return;

    const newPlayer: Player = {
      id: crypto.randomUUID(),
      name: form.name,
      number: form.number,
      position: form.position
    };

    addPlayer(newPlayer);
    setForm({ name: "", number: "", position: "" as Position });
  };

  /* =========================
     📥 BULK ADD
  ========================= */
  const handleBulkAdd = () => {
    const lines = bulkInput.split("\n");

    lines.forEach((line) => {
      if (!line.trim()) return;

      let name = "";
      let number = "";
      let position = "" as Position;

      if (line.includes(",")) {
        const parts = line.split(",");
        name = parts[0]?.trim() || "";
        number = parts[1]?.trim() || "";
        position = (parts[2]?.trim() || "") as Position;
      } else {
        const parts = line.trim().split(" ");
        name = parts[0] || "";
        position = (parts[1] || "") as Position;
      }

      position = (position || "").toUpperCase() as Position;

      const newPlayer: Player = {
        id: crypto.randomUUID(),
        name,
        number,
        position
      };

      if (name) addPlayer(newPlayer);
    });

    setBulkInput("");
  };

  return (
    <div className="page">

      {/* =========================
         🧍 SINGLE PLAYER FORM
      ========================= */}
      <form onSubmit={handleSubmit} style={{ marginBottom: "30px" }}>
        <input
          placeholder="Name"
          value={form.name}
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
        />

        <input
          placeholder="Number"
          value={form.number}
          onChange={(e) =>
            setForm({ ...form, number: e.target.value })
          }
        />

        <select
          value={form.position}
          onChange={(e) =>
            setForm({
              ...form,
              position: e.target.value as Position
            })
          }
        >
          <option value="">Select Position</option>

          <optgroup label="Offense">
            <option value="QB">QB</option>
            <option value="RB">RB</option>
            <option value="X">X</option>
            <option value="Y">Y</option>
            <option value="Z">Z</option>
            <option value="A">A</option>
          </optgroup>

          <optgroup label="Defense">
            <option value="MLB">MLB</option>
            <option value="CB1">CB1</option>
            <option value="CB2">CB2</option>
            <option value="Nickel">Nickel</option>
            <option value="Dime">Dime</option>
            <option value="Saf1">Saf1</option>
            <option value="Saf2">Saf2</option>
          </optgroup>
        </select>

        <button type="submit">Add Player</button>
      </form>

      {/* =========================
         📥 BULK INPUT
      ========================= */}
      <div className="bulk-section" style={{ marginBottom: "30px" }}>
        <h3>Bulk Add Roster</h3>

        <textarea
          placeholder={`Examples:
Mahomes,15,QB
Kelce,87,Y
Hill,10,Z

OR

Mahomes QB
Kelce Y

OR

Mahomes`}
          value={bulkInput}
          onChange={(e) => setBulkInput(e.target.value)}
          rows={8}
          style={{ width: "100%" }}
        />

        <button onClick={handleBulkAdd} style={{ marginTop: "10px" }}>
          Add All Players
        </button>
      </div>

      {/* =========================
         📋 ROSTER LIST
      ========================= */}
      <div className="roster-list">
        <h3>Current Roster ({players.length})</h3>

        {players.length === 0 ? (
          <p>No players added yet</p>
        ) : (
          <div className="roster-grid">
            {players.map((player) => (
              <div key={player.id} className="roster-card">
                <div>
                  <strong>{player.name}</strong>
                </div>

                <div>
                  #{player.number || "--"} • {player.position || "N/A"}
                </div>

                <button
                  onClick={() => removePlayer(player.id)}
                >
                  ❌ Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}