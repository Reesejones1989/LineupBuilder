export type Position =
  | "QB"
  | "RB"
  | "X"
  | "Y"
  | "Z"
  | "A"
  | "MLB"
  | "CB1"
  | "CB2"
  | "Nickel"
  | "Dime"
  | "Saf1"
  | "Saf2";

export interface Player {
  id: string;
  name: string;
  number: string;
  position: Position;
}

export type Lineup = {
  [key in Position]?: Player;
};