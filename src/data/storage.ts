import { seedState } from "./seed";
import type { DemoState } from "../domain/types";

const STORAGE_KEY = "fieldkit-demo-state-v1";

export function loadDemoState(): DemoState {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  return saved ? (JSON.parse(saved) as DemoState) : structuredClone(seedState);
}

export function saveDemoState(state: DemoState): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetDemoState(): DemoState {
  window.localStorage.removeItem(STORAGE_KEY);
  return structuredClone(seedState);
}
