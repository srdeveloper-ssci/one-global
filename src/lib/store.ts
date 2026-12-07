import { create } from "zustand";

/** Global scroll progress (0 → 1), shared between DOM and the 3D scene. */
type ScrollState = {
  progress: number;
  setProgress: (p: number) => void;
};

export const useScrollStore = create<ScrollState>((set) => ({
  progress: 0,
  setProgress: (progress) => set({ progress }),
}));

/** App lifecycle: loader finished → intro animations may start. */
type AppState = {
  loaded: boolean;
  setLoaded: (v: boolean) => void;
};

export const useAppStore = create<AppState>((set) => ({
  loaded: false,
  setLoaded: (loaded) => set({ loaded }),
}));
