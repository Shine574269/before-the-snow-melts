// The piece played in scenes/Guzheng.ts, kept apart from the scene so that it can be swapped for another one.
// "风雪" (Wind and Snow) is original: B 羽 mode, quiet – rising wind – storm – quiet. It quotes no existing guzheng piece.
// Only notes of the tuning D E F# A B (57–86, see STR in the scene) can be shown on the strings; low notes are only heard.
export type Note = [number, number, ('up' | 'shake' | '')?]; // midi, length in eighths, ornament (slide up into it / vibrato)
export type Phrase = { notes: Note[]; low: number[] }; // low: one bass note for each bar of six eighths
export type Tune = {
  eighth: number; fast: number; // seconds per eighth note: quiet parts, storm
  calm: Phrase; storm: Phrase; end: Phrase;
  shake: number[]; // strings for the finger tremolo (摇指), one after the other
  strum: number[][]; // chords for the strums (扫弦)
  whirl: number[]; // the running figure under the strums, in half-eighths
};
export const WIND_AND_SNOW: Tune = {
  eighth: .235, fast: .15,
  calm: { notes: [[71, 3], [78, 3, 'shake'], [76, 2], [74, 1], [71, 3, 'shake'], [69, 2], [71, 1], [74, 3, 'up'], [76, 6, 'shake']], low: [47, 52, 50, 52] },
  storm: { notes: [[83, 3], [81, 2], [78, 1], [81, 3], [76, 3], [78, 2], [76, 1], [74, 2], [71, 1], [69, 6, 'shake'], [83, 3], [86, 3], [83, 2], [81, 1], [78, 3], [76, 2], [78, 1], [69, 2], [74, 1], [71, 6, 'shake']], low: [47, 45, 50, 45, 47, 54, 52, 47] },
  end: { notes: [[71, 3], [78, 3, 'shake'], [81, 2], [78, 1], [76, 3], [74, 2], [76, 1], [69, 3, 'up'], [71, 6, 'shake']], low: [47, 54, 50, 47] },
  shake: [78, 83],
  strum: [[47, 54, 59, 62], [45, 52, 57, 64], [50, 57, 62, 66], [47, 54, 59, 66]],
  whirl: [59, 66, 71, 69, 66, 64, 62, 66, 71, 74, 71, 66],
};
