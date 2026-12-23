// Every picture is drawn on canvases made here, so the art also works in Node for checking.
let factory = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const setCanvasFactory = (f) => { factory = f; };
export const makeCanvas = (w, h) => { const c = factory(w, h); c.getContext('2d').imageSmoothingEnabled = false; return c; };

export const INK = '#2a2233';
// Ramps run dark to light and drift from cool shadows to warm highlights.
export const PAL = {
  ink: ['#17131f', '#2a2233', '#443a52', '#6b6079'], stone: ['#4a4a5e', '#6d7082', '#979aa3', '#c4c4bd', '#e8e4d4'],
  wood: ['#43293a', '#6b3f3c', '#955c42', '#bf8450', '#dfb074'], sand: ['#a8835e', '#cfaa74', '#e6cb93', '#f3e2b3'],
  grass: ['#2c5547', '#3f7a4c', '#5d9c4f', '#86ba5a', '#b5d673'], leaf: ['#1f4545', '#2f6b4a', '#4c9150', '#82b858'],
  sea: ['#1f3a5f', '#2b5a80', '#3b809b', '#62abb0', '#a5d8c8'], soil: ['#3d2735', '#5a3a3a', '#7a5142', '#9c6d4e'],
  brick: ['#5a2f3f', '#8a4444', '#b5614f', '#d68a65'], roof: ['#3b3350', '#54507a', '#7577a3', '#a3a8c6'],
  cream: ['#a08f86', '#cfbfa2', '#ece0c0', '#fff8e3'], red: ['#6b2340', '#a8324a', '#d9534f', '#f58a6a'],
  yellow: ['#a35a2c', '#d98b32', '#f5be45', '#ffe98a'], pink: ['#8a3a6a', '#c75f8b', '#ee92a8', '#ffc9c4'],
  blue: ['#2a3568', '#3d5a9c', '#5b8fc7', '#96c9e3'], purple: ['#3e2a5e', '#6a4590', '#9b70bd', '#cfa8dc'],
  skin: { a: ['#8f5046', '#c9826a', '#eab08c', '#fbd7b2'], b: ['#6b3a3a', '#99593f', '#c4825a', '#e3ab7c'], c: ['#3f2430', '#65393a', '#8c5644', '#b37a5a'] },
};
