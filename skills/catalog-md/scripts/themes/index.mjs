// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import fjord from './fjord.mjs';
import atelier from './atelier.mjs';
import kraft from './kraft.mjs';
import circuit from './circuit.mjs';
import noir from './noir.mjs';

export const THEMES = Object.fromEntries([fjord, atelier, kraft, circuit, noir].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'fjord';
