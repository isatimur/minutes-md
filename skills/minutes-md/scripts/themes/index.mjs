// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import parish from './parish.mjs';
import startup from './startup.mjs';
import residents from './residents.mjs';
import register from './register.mjs';
import club from './club.mjs';

export const THEMES = Object.fromEntries([parish, startup, residents, register, club].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'club';
