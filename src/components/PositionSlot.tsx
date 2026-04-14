import { useDroppable } from "@dnd-kit/core";
import type { ReactNode } from "react";

interface Props {
  id: string;
  children?: ReactNode;
  style?: React.CSSProperties;
}

export default function PositionSlot({ id, children, style }: Props) {
  const { setNodeRef } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className="slot"
      style={{ position: "absolute", ...style, transform: "translate(-50%, -50%)" }}
    >
      <h4>{id}</h4>
      {children}
    </div>
  );
}