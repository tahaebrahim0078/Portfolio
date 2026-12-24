// The five scenes, in order. `focus` is the object-position of the picture,
// so the character stays in frame when a wide still is cropped to a phone.
export const scenes = [
  { id: "awaken", label: "Awaken", kanji: "覚醒", focus: "52% 50%" },
  { id: "fighter", label: "Fighter", kanji: "剣士", focus: "78% 50%" },
  { id: "arsenal", label: "Arsenal", kanji: "武器", focus: "26% 50%" },
  { id: "gates", label: "Gates", kanji: "門", focus: "50% 50%" },
  { id: "final", label: "Your move", kanji: "決着", focus: "40% 50%" },
];

export const GATES = scenes.findIndex((s) => s.id === "gates");

export const still = (id) => `/scenes/${id}.webp`;
export const clip = (id) => `/scenes/${id}.mp4`;
export const idleClip = (id) => `/scenes/${id}-idle.mp4`;
