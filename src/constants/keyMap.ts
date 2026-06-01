export type CategoryType =
  | "idiophones"
  | "membranophones"
  | "chordophones"
  | "aerophones";

export const CATEGORIES: CategoryType[] = [
  "idiophones",
  "membranophones",
  "chordophones",
  "aerophones",
];

export const INSTRUMENT_OPTIONS: Record<CategoryType, string[]> = {
  idiophones: ["Piano", "Marimba", "Vibraphone"],
  membranophones: ["Drums", "Tabla", "Bongos"],
  chordophones: ["Guitar", "Cello", "Harp"],
  aerophones: ["Flute", "Trumpet", "Pipe Organ"],
};

export const ROW_MAP: Record<CategoryType, string[]> = {
  idiophones: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="],
  membranophones: ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  chordophones: ["a", "s", "d", "f", "g", "h", "j", "k", "l", ";"],
  aerophones: ["z", "x", "c", "v", "b", "n", "m", ",", ".", "/"],
};

// Maps a specific key to its category and note
export const KEY_TO_NOTE: Record<
  string,
  { category: CategoryType; note: string }
> = {};

const SCALE = ["C", "D", "E", "F", "G", "A", "B"];

CATEGORIES.forEach((cat, rowIndex) => {
  const row = ROW_MAP[cat];
  row.forEach((key, colIndex) => {
    // Each row starts at a different octave
    const baseOctave = 2 + rowIndex;
    const noteName = SCALE[colIndex % 7];
    const octave = baseOctave + Math.floor(colIndex / 7);
    KEY_TO_NOTE[key] = { category: cat, note: `${noteName}${octave}` };
  });
});
