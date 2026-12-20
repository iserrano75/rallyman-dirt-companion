export type Language = 'es' | 'en' | 'fr';

export type GameMode = 'single' | 'rally';

export type CarColor = 'red' | 'yellow' | 'blue' | 'green' | 'orange' | 'purple';

export type Gear = 1 | 2 | 3 | 4 | 5 | 6;

export type Screen = 'setup' | 'stage-active' | 'stage-end' | 'results';

export interface Player {
  id: string;
  name: string;
  color: CarColor;
}

export interface TurnEntry {
  id: string;
  playerId: string;
  gear: Gear;
  /** Net Second tokens gained (+) or spent (-) during this turn */
  secondTokensDelta?: number;
  timestamp: number;
}

export interface TokenBreakdown {
  minus1: number;
  minus3: number;
  minus5: number;
  manual: number;
}

export interface StagePlayerAdjustment {
  tokens: TokenBreakdown;
  retired: boolean;
}

export interface StageData {
  stageNumber: number; // 1, 2, or 3
  turns: TurnEntry[];
  adjustments: Record<string, StagePlayerAdjustment>;
  finalized: boolean;
}

export interface GameState {
  mode: GameMode;
  players: Player[];
  stages: StageData[];
  currentStageIndex: number; // 0-based
  screen: Screen;
  createdAt: number;
}
