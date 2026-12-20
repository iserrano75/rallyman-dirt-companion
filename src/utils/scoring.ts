import { GEAR_TIMES, RETIRE_PENALTY_SECONDS, createEmptyTokens } from '../constants';
import type { Player, StageData, StagePlayerAdjustment, TokenBreakdown, TurnEntry } from '../types';

export function getPlayerTurns(stage: StageData, playerId: string): TurnEntry[] {
  return stage.turns.filter((t) => t.playerId === playerId);
}

export function getAdjustment(stage: StageData, playerId: string): StagePlayerAdjustment {
  return stage.adjustments[playerId] ?? { tokens: createEmptyTokens(), retired: false };
}

export function getTotalShavedSeconds(tokens: TokenBreakdown): number {
  const sum = tokens.minus1 * 1 + tokens.minus3 * 3 + tokens.minus5 * 5 + tokens.manual;
  return Math.max(0, Math.round(sum));
}

export function calculateRawStageTime(stage: StageData, playerId: string): number {
  return getPlayerTurns(stage, playerId).reduce((acc, turn) => acc + GEAR_TIMES[turn.gear], 0);
}

export function calculateStageTokenBalance(stage: StageData, playerId: string): number {
  return getPlayerTurns(stage, playerId).reduce(
    (acc, turn) => acc + (turn.secondTokensDelta ?? 0),
    0
  );
}

export interface PlayerStageSummary {
  player: Player;
  turns: TurnEntry[];
  turnCount: number;
  rawTime: number;
  turnTokensBalance: number;
  extraShavedSeconds: number;
  shavedSeconds: number;
  tokens: TokenBreakdown;
  retired: boolean;
  finalTime: number;
  position: number;
  gap: number;
}

/**
 * Computes stage results for all players, applying Second token deductions
 * and the official Rallyman: DIRT Retiring rule (slowest finishing player + 1:00).
 */
export function computeStageStandings(stage: StageData, players: Player[]): PlayerStageSummary[] {
  // First pass: calculate base final time for non-retired players
  const baseRows = players.map((player) => {
    const turns = getPlayerTurns(stage, player.id);
    const rawTime = turns.reduce((sum, t) => sum + GEAR_TIMES[t.gear], 0);
    const turnTokensBalance = turns.reduce((sum, t) => sum + (t.secondTokensDelta ?? 0), 0);
    const adj = getAdjustment(stage, player.id);
    const extraShavedSeconds = getTotalShavedSeconds(adj.tokens);
    const shavedSeconds = Math.max(0, turnTokensBalance + extraShavedSeconds);
    const computedFinal = Math.max(0, rawTime - shavedSeconds);
    return {
      player,
      turns,
      turnCount: turns.length,
      rawTime,
      turnTokensBalance,
      extraShavedSeconds,
      shavedSeconds,
      tokens: adj.tokens,
      retired: adj.retired,
      computedFinal,
    };
  });

  const nonRetiredTimes = baseRows.filter((r) => !r.retired).map((r) => r.computedFinal);
  const slowestFinisher = nonRetiredTimes.length > 0 ? Math.max(...nonRetiredTimes) : 0;

  const withFinal = baseRows.map((row) => ({
    ...row,
    finalTime: row.retired ? slowestFinisher + RETIRE_PENALTY_SECONDS : row.computedFinal,
  }));

  // Sort ascending (lowest time wins)
  const sorted = [...withFinal].sort((a, b) => {
    if (a.finalTime !== b.finalTime) return a.finalTime - b.finalTime;
    if (a.retired !== b.retired) return a.retired ? 1 : -1;
    return a.player.name.localeCompare(b.player.name);
  });

  const leaderTime = sorted.length > 0 ? sorted[0].finalTime : 0;

  // Competition ranking (1, 1, 3 on ties)
  return sorted.map((row, idx) => {
    let position = idx + 1;
    if (idx > 0 && sorted[idx - 1].finalTime === row.finalTime) {
      let k = idx;
      while (k > 0 && sorted[k - 1].finalTime === row.finalTime) k--;
      position = k + 1;
    }
    return {
      player: row.player,
      turns: row.turns,
      turnCount: row.turnCount,
      rawTime: row.rawTime,
      turnTokensBalance: row.turnTokensBalance,
      extraShavedSeconds: row.extraShavedSeconds,
      shavedSeconds: row.shavedSeconds,
      tokens: row.tokens,
      retired: row.retired,
      finalTime: row.finalTime,
      position,
      gap: Math.max(0, row.finalTime - leaderTime),
    };
  });
}

export interface OverallStandingRow {
  player: Player;
  stageSummaries: (PlayerStageSummary | null)[]; // aligned to stages array
  totalTime: number;
  position: number;
  gap: number;
  hasRetired: boolean;
}

export function computeOverallStandings(
  stages: StageData[],
  players: Player[],
  includeUpToStageIndex?: number
): OverallStandingRow[] {
  const limit = includeUpToStageIndex !== undefined ? includeUpToStageIndex + 1 : stages.length;
  const activeStages = stages.slice(0, limit);
  const perStage = activeStages.map((s) => computeStageStandings(s, players));

  const rows = players.map((player) => {
    const stageSummaries = perStage.map((list) => list.find((item) => item.player.id === player.id) ?? null);
    const totalTime = stageSummaries.reduce((sum, s) => sum + (s?.finalTime ?? 0), 0);
    const hasRetired = stageSummaries.some((s) => s?.retired);
    return { player, stageSummaries, totalTime, hasRetired };
  });

  const sorted = [...rows].sort((a, b) => {
    if (a.totalTime !== b.totalTime) return a.totalTime - b.totalTime;
    return a.player.name.localeCompare(b.player.name);
  });

  const leaderTime = sorted.length > 0 ? sorted[0].totalTime : 0;

  return sorted.map((row, idx) => {
    let position = idx + 1;
    if (idx > 0 && sorted[idx - 1].totalTime === row.totalTime) {
      let k = idx;
      while (k > 0 && sorted[k - 1].totalTime === row.totalTime) k--;
      position = k + 1;
    }
    return {
      ...row,
      position,
      gap: Math.max(0, row.totalTime - leaderTime),
    };
  });
}

/** Suggest the driver with the fewest logged turns in the current stage (round-robin helper) */
export function getNextSuggestedPlayerId(stage: StageData, players: Player[]): string {
  if (players.length === 0) return '';
  let minCount = Infinity;
  let chosen = players[0].id;
  for (const p of players) {
    const count = getPlayerTurns(stage, p.id).length;
    if (count < minCount) {
      minCount = count;
      chosen = p.id;
    }
  }
  return chosen;
}
