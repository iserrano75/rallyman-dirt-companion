import React from 'react';
import { Flag, Plus, Undo2 } from 'lucide-react';
import { CAR_COLOR_MAP, GEAR_COLORS, GEAR_TIMES, formatGap, formatTime } from '../constants';
import { useI18n } from '../i18n';
import type { GameMode, Player, StageData, TurnEntry } from '../types';
import { calculateRawStageTime, calculateStageTokenBalance, computeOverallStandings, getPlayerTurns } from '../utils/scoring';
import { CarIcon } from './CarIcon';

interface StageActiveScreenProps {
  mode: GameMode;
  players: Player[];
  stages: StageData[];
  currentStageIndex: number;
  onOpenNewTurn: () => void;
  onUndoLastTurn: () => void;
  onRemoveTurn: (turn: TurnEntry, player: Player) => void;
  onRequestEndStage: () => void;
}

export const StageActiveScreen: React.FC<StageActiveScreenProps> = ({
  mode,
  players,
  stages,
  currentStageIndex,
  onOpenNewTurn,
  onUndoLastTurn,
  onRemoveTurn,
  onRequestEndStage,
}) => {
  const { t } = useI18n();
  const stage = stages[currentStageIndex];
  const isGreenStage = mode === 'rally' && stage.stageNumber === 2;

  const priorStandings =
    mode === 'rally' && currentStageIndex > 0
      ? computeOverallStandings(stages, players, currentStageIndex - 1)
      : null;

  const orderedPlayers = priorStandings
    ? priorStandings.map((row) => row.player)
    : players;

  const hasAnyTurns = stage.turns.length > 0;

  return (
    <>
      <section className="panel">
        <div className={`panel-header-strip ${isGreenStage ? '' : 'red-accent'}`}>
          <h1
            className="panel-title"
            style={{ color: isGreenStage ? 'var(--rally-green-stage)' : 'var(--rally-red-deep)' }}
          >
            {t('stage.stageLabel', { n: stage.stageNumber })} · {t('stage.stageCode', { n: stage.stageNumber })}
          </h1>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onUndoLastTurn}
            disabled={!hasAnyTurns}
            title={t('stage.undoLast')}
          >
            <Undo2 size={16} />
            {t('stage.undoLast')}
          </button>
        </div>

        {/* Driver cards */}
        <div className={`driver-list ${players.length >= 3 ? 'grid-2' : ''}`}>
          {orderedPlayers.map((player) => {
            const colorMeta = CAR_COLOR_MAP[player.color];
            const turns = getPlayerTurns(stage, player.id);
            const rawTime = calculateRawStageTime(stage, player.id);
            const tokenBalance = calculateStageTokenBalance(stage, player.id);
            const priorRow = priorStandings?.find((r) => r.player.id === player.id);

            return (
              <article
                key={player.id}
                className="driver-stage-card"
                style={{ borderLeftColor: colorMeta.hex }}
              >
                <div className="driver-card-top">
                  <div className="driver-identity">
                    <CarIcon color={player.color} size={32} />
                    <div style={{ minWidth: 0 }}>
                      <div className="driver-name-label">{player.name}</div>
                      <div className="driver-meta">
                        <span>{t('colors.' + player.color)}</span>
                        <span>·</span>
                        <span>{t('stage.turnsLogged', { count: turns.length })}</span>
                        {priorRow && (
                          <>
                            <span>·</span>
                            <span style={{ fontWeight: 700, color: 'var(--rally-blue)' }}>
                              #{priorRow.position} ({formatTime(priorRow.totalTime)})
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="driver-right-stats">
                    {tokenBalance !== 0 && (
                      <span
                        className={`token-balance-pill ${tokenBalance > 0 ? 'gain' : 'spend'}`}
                        title={t('stage.tokenBalance', { count: tokenBalance })}
                      >
                        <span className="token-balance-disc">s</span>
                        {tokenBalance > 0 ? `+${tokenBalance}` : tokenBalance}
                      </span>
                    )}
                    <div className="chrono-display" aria-label={t('stage.provisionalTime')}>
                      {formatTime(rawTime)}
                    </div>
                  </div>
                </div>

                {/* Turn history chips */}
                <div className="turns-strip">
                  {turns.length === 0 ? (
                    <span className="muted-note" style={{ fontSize: '0.8rem', fontStyle: 'italic' }}>
                      {t('stage.noTurns')}
                    </span>
                  ) : (
                    turns.map((turn, idx) => {
                      const gMeta = GEAR_COLORS[turn.gear];
                      return (
                        <button
                          key={turn.id}
                          type="button"
                          className="turn-chip"
                          onClick={() => onRemoveTurn(turn, player)}
                          title={`${t('turnModal.gearName', { gear: turn.gear })} (+${GEAR_TIMES[turn.gear]}s)`}
                        >
                          <span style={{ color: '#adb3a7' }}>#{idx + 1}</span>
                          <span style={{ color: gMeta.lcd }}>
                            {t('setup.gearShort', { gear: turn.gear })}
                          </span>
                          <span style={{ color: '#dfe3dc' }}>{GEAR_TIMES[turn.gear]}s</span>
                          {(turn.secondTokensDelta ?? 0) !== 0 && (
                            <span
                              className={`turn-chip-token ${
                                (turn.secondTokensDelta ?? 0) > 0 ? 'gain' : 'spend'
                              }`}
                            >
                              {(turn.secondTokensDelta ?? 0) > 0
                                ? `+${turn.secondTokensDelta}`
                                : turn.secondTokensDelta}
                              s
                            </span>
                          )}
                          <span className="turn-remove-x" aria-hidden="true">×</span>
                        </button>
                      );
                    })
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Rally overall standings preview when on SS2 / SS3 */}
      {priorStandings && (
        <section className="panel">
          <h2 className="section-subhead">{t('stage.rallyStandingHint')}</h2>
          <div className="standings-list">
            {priorStandings.map((row) => (
              <div key={row.player.id} className="standing-row">
                <div className="standing-left">
                  <span className={`rank-badge ${row.position <= 3 ? `p${row.position}` : ''}`}>
                    #{row.position}
                  </span>
                  <CarIcon color={row.player.color} size={22} />
                  <span style={{ fontWeight: 700, fontFamily: 'var(--font-display)', fontSize: '1.08rem' }}>
                    {row.player.name}
                  </span>
                </div>
                <div className="standing-right">
                  {row.gap > 0 && <span className="gap-pill">{formatGap(row.gap)}</span>}
                  <span className="chrono-display" style={{ fontSize: '1.05rem', minWidth: 66, padding: '3px 8px' }}>
                    {formatTime(row.totalTime)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Sticky Bottom Actions */}
      <div className="sticky-action-bar">
        <div className="sticky-action-inner">
          <button type="button" className="btn btn-green" onClick={onOpenNewTurn}>
            <Plus size={22} strokeWidth={2.8} />
            {t('stage.newTurn')}
          </button>
          <button type="button" className="btn btn-primary" onClick={onRequestEndStage}>
            <Flag size={18} />
            {t('stage.endStage')}
          </button>
        </div>
      </div>
    </>
  );
};
