export const KEY_MAP: Record<string, string> = {
  "1": "C2",
  "2": "D2",
  "3": "E2",
  "4": "F2",
  "5": "G2",
  "6": "A2",
  "7": "B2",
  "8": "C3",
  "9": "D3",
  "0": "E3",
  "-": "F3",
  "=": "G3",
};

export const ORDERED_KEYS = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "0",
  "-",
  "=",
];

export type InstrumentType = "piano" | "guitar" | "drums";

export const INSTRUMENTS: InstrumentType[] = ["piano", "guitar", "drums"];
