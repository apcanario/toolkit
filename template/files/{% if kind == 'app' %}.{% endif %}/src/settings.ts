// What the app keeps on the phone. The logic has no page in it, so a unit test can run it.
export interface Settings { level: number }

const FIRST: Settings = { level: 50 };

/** The settings from the text that was kept. What is missing or damaged gets its first value. */
export function parse(text: string | null): Settings {
  let kept: Partial<Settings> | null = null;
  try { kept = JSON.parse(text ?? 'null') as Partial<Settings> | null; } catch { /* damaged text */ }
  const level = kept?.level;
  return { level: typeof level === 'number' && level >= 0 && level <= 100 ? level : FIRST.level };
}
