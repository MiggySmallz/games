// Everything that differs between the two maps, apart from their layouts.
import { LEVEL, R, LAMP } from './level.js';
import { LEVEL2, END, at } from './level2.js';
import world1 from '../assets/world.glb';
import world2 from '../assets/world2.glb';
import { STORY, ENDING, STORY2, ENDING2 } from './story.js';

// Light changes with height on the stack, and with distance along the coast.
const M1 = [
  { at: 0, fog: '#7c8b94', top: '#4a5b69', key: '#ffe3c4', ki: 2.5, amb: '#a9bccb', gnd: '#6b6d6a', ai: 2.5, den: 0.0085, star: 0, glow: 0.12 },
  { at: 26, fog: '#7f8a94', top: '#51606f', key: '#ffdfc0', ki: 2.2, amb: '#aab8c5', gnd: '#686b6f', ai: 2.5, den: 0.013, star: 0, glow: 0.1 },
  { at: 43, fog: '#8a8f98', top: '#69717d', key: '#ffd9bd', ki: 1.7, amb: '#b0b7c2', gnd: '#70727b', ai: 2.5, den: 0.026, star: 0, glow: 0.1 },
  { at: 57, fog: '#b98a76', top: '#35415f', key: '#ffb683', ki: 3.0, amb: '#8f9abc', gnd: '#7d5d58', ai: 2.1, den: 0.008, star: 0.25, glow: 0.7 },
  { at: 68, fog: '#6a5a6e', top: '#1a2340', key: '#e9a78c', ki: 2.4, amb: '#7e8ab4', gnd: '#4d4663', ai: 1.9, den: 0.006, star: 0.7, glow: 0.45 },
  { at: 83, fog: '#2c3a56', top: '#080d1d', key: '#b9cbf2', ki: 2.2, amb: '#6478aa', gnd: '#303954', ai: 1.7, den: 0.0045, star: 1, glow: 0.05 },
];
const M2 = [
  { at: 0, fog: '#c4a7a2', top: '#66789c', key: '#ffc79a', ki: 2.5, amb: '#a9b0cc', gnd: '#85756e', ai: 2.1, den: 0.0042, star: 0.15, glow: 0.8 },
  { at: 60, fog: '#c2c3c6', top: '#7898b8', key: '#ffe2c2', ki: 2.7, amb: '#b2c1d4', gnd: '#8c857b', ai: 2.2, den: 0.0036, star: 0, glow: 0.35 },
  { at: 122, fog: '#b4cad6', top: '#568cba', key: '#fff0da', ki: 3.0, amb: '#b3cbde', gnd: '#8e8f7a', ai: 2.2, den: 0.0026, star: 0, glow: 0.1 },
  { at: 172, fog: '#dcc29d', top: '#7293b4', key: '#ffd493', ki: 3.1, amb: '#b3bccb', gnd: '#978867', ai: 2.1, den: 0.0028, star: 0, glow: 0.5 },
  { at: 226, fog: '#b58c8b', top: '#38436b', key: '#ffa272', ki: 2.3, amb: '#9196bb', gnd: '#77625d', ai: 1.9, den: 0.0036, star: 0.5, glow: 0.9 },
];

export const MAPS = {
  1: {
    id: 1, name: 'The Light', key: 'unlit-save-1', glb: world1, level: LEVEL, C: LEVEL.C, at: (s) => ({ x: R * Math.sin(s / R), z: R * Math.cos(s / R), th: s / R }),
    moods: M1, moodOf: (s, y) => y, top: 82, end: { s: LAMP.s, y: LAMP.y, r: 2.4 }, story: STORY, ending: ENDING, wake: 'wake', endTitle: 'Lit', next: 'Go ashore', again: 'Wash ashore again',
    where: (s, y) => `${Math.max(0, y - 0.6).toFixed(0)} m up`,
  },
  2: {
    id: 2, name: 'The Letters', key: 'unlit-save-2', glb: world2, level: LEVEL2, C: 0, at,
    moods: M2, moodOf: (s) => s, top: 70, end: END, story: STORY2, ending: ENDING2, wake: 'wake2', endTitle: 'Home', next: 'Back to the light', again: 'Set out again',
    where: (s) => `${Math.max(0, Math.round(((s + 2) / (END.s + 2)) * 100))}% of the way`,
  },
};
