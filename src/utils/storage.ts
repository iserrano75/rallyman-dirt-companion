import type { GameState } from '../types';

const STORAGE_KEY = 'rallyman-dirt:game-state:v1';

export function loadGameState(): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (
      !parsed ||
      !Array.isArray(parsed.players) ||
      !Array.isArray(parsed.stages) ||
      parsed.players.length === 0 ||
      parsed.stages.length === 0
    ) {
      return null;
    }
    return parsed as GameState;
  } catch {
    return null;
  }
}

export function saveGameState(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function clearGameState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore errors
  }
}
