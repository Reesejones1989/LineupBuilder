import type { Player } from "../data/types";

export default function PlayerCard({ player }: { player: Player }) {
  return (
    <div className="player-card">
      <strong>#{player.number}</strong> {player.name}
      <div>{player.position}</div>
    </div>
  );
}