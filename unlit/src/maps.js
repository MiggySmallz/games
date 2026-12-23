// Everything that differs between the maps, apart from their layouts.
import { LEVEL, R, LAMP } from './level.js';
import { LEVEL2, END, at } from './level2.js';
import { LEVEL3, END as END3, at as at3 } from './level3.js';
import world1 from '../assets/world.glb';
import world2 from '../assets/world2.glb';
import world3 from '../assets/world3.glb';
import { STORY, ENDING, STORY2, ENDING2, STORY3, ENDING3 } from './story.js';

// Light changes with height on the stack, and with distance along the coast.
// On the ice it goes by height again: snow, then the northern lights above the storm, then morning.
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
const M3 = [
  { at: 0, fog: '#2f4964', top: '#15263f', key: '#bcd4f6', ki: 1.75, amb: '#7f9ec4', gnd: '#4d6a87', ai: 1.55, den: 0.009, star: 0.6, glow: 0, snow: 0.5 },
  { at: 28, fog: '#2d4761', top: '#12213a', key: '#bcd4f6', ki: 1.9, amb: '#7f9ec6', gnd: '#4b6885', ai: 1.7, den: 0.012, star: 0.6, glow: 0, snow: 0.7 },
  { at: 45, fog: '#5c7089', top: '#384c68', key: '#cfdef2', ki: 1.9, amb: '#93a9c4', gnd: '#647890', ai: 1.95, den: 0.024, star: 0, glow: 0, snow: 1 },
  { at: 57, fog: '#31496b', top: '#0b1530', key: '#c2d6f7', ki: 2.5, amb: '#86a2cb', gnd: '#516a8a', ai: 2.1, den: 0.0055, star: 1, glow: 0.05, aur: 1, snow: 0.3 },
  { at: 78, fog: '#4d5478', top: '#101a3a', key: '#cbc9ee', ki: 2.4, amb: '#8a98c6', gnd: '#575f84', ai: 2.0, den: 0.004, star: 1, glow: 0.35, aur: 0.9, snow: 0.15 },
  { at: 98, fog: '#dc9f88', top: '#3f5688', key: '#ffc495', ki: 3.0, amb: '#a5a7c9', gnd: '#8a7280', ai: 2.0, den: 0.0028, star: 0.25, glow: 1, aur: 0.1, snow: 0.05 },
];

export const MAPS = {
  1: {
    id: 1, name: 'The Light', key: 'unlit-save-1', glb: world1, level: LEVEL, C: LEVEL.C, at: (s) => ({ x: R * Math.sin(s / R), z: R * Math.cos(s / R), th: s / R }),
    moods: M1, moodOf: (s, y) => y, top: 82, end: { s: LAMP.s, y: LAMP.y, r: 2.4 }, story: STORY, ending: ENDING, wake: 'wake', endTitle: 'Lit', next: 'Go ashore', again: 'Wash ashore again',
    where: (s, y) => `${Math.max(0, y - 0.6).toFixed(0)} m up`,
  },
  2: {
    id: 2, name: 'The Letters', key: 'unlit-save-2', glb: world2, level: LEVEL2, C: 0, at,
    moods: M2, moodOf: (s) => s, top: 70, end: END, story: STORY2, ending: ENDING2, wake: 'wake2', endTitle: 'Home', next: 'Follow the bell', again: 'Set out again',
    where: (s) => `${Math.max(0, Math.round(((s + 2) / (END.s + 2)) * 100))}% of the way`,
    far: [95, 85.3, -326],
  },
  3: {
    id: 3, name: 'The Relief', key: 'unlit-save-3', glb: world3, level: LEVEL3, C: 0, at: at3,
    moods: M3, moodOf: (s, y) => y, top: 98, end: END3, story: STORY3, ending: ENDING3, wake: 'wake3', endTitle: 'Relieved', next: 'Back to the light', again: 'Cross the ice again',
    where: (s, y) => `${Math.max(0, y - 0.6).toFixed(0)} m up`, far: [-95, 85.3, -316],
  },
};
