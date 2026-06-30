import { create } from 'zustand';

/**
 * Global animation state shared across the cinematic timeline.
 * Used to coordinate the preloader → hero handoff, cursor variant,
 * and scroll progress fed into the 3D scenes.
 */
export const useMotionStore = create((set) => ({
  // preloader finished → triggers hero entrance
  preloaded: false,
  setPreloaded: (v) => set({ preloaded: v }),

  // normalized mouse position (-1..1)
  mouseX: 0,
  mouseY: 0,
  setMouse: (x, y) => set({ mouseX: x, mouseY: y }),

  // smooth scroll progress 0..1 for the whole page
  scrollProgress: 0,
  setScrollProgress: (v) => set({ scrollProgress: v }),

  // cursor state — 'default' | 'hover' | 'view'
  cursorState: 'default',
  setCursorState: (s) => set({ cursorState: s }),

  // reduced motion preference
  reducedMotion: false,
  setReducedMotion: (v) => set({ reducedMotion: v }),
}));