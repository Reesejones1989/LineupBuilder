import type { Position } from "./types";

export const OFFENSE: Position[] = ["QB", "RB", "X", "Y", "Z", "A"];

export const DEFENSE: Position[] = [
  "MLB",
  "CB1",
  "CB2",
  "Nickel",
  "Dime",
  "Saf1",
  "Saf2"
];

export const ALL_POSITIONS: Position[] = [...OFFENSE, ...DEFENSE];
