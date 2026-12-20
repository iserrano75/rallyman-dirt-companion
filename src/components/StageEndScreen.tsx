import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp, RotateCcw, Trophy } from 'lucide-react';
import {
  CAR_COLOR_MAP,
  GEAR_COLORS,
  GEAR_TIMES,
  RALLY_STAGE_COUNT,
  formatGap,
  formatTime,
} from '../constants';
import { useI18n } from '../i18n';
import type { GameMode, Player, StageData, TokenBreakdown } from '../types';
import { computeOverallStandings, computeStageStandings } from '../utils/scoring';
import { CarIcon } from './CarIcon';

interface StageEndScreenProps {
  mode: GameMode;
  players: Player[];
  stages: StageData[];
  currentStageIndex: number;
  onUpdateTokens: (playerId: string, tokens: TokenBreakdown) => void;
  onToggleRetired: (playerId: string, retired: boolean) => void;
  onBackToTurns: () => void;
  onAdvanceStage: () => void;
}

export const StageEndScreen: React.FC<StageEndScreenProps> = ({
  mode,
  players,
  stages,
  currentStageIndex,
  onUpdateTokens,
  onToggleRetired,
  onBackToTurns,
  onAdvanceStage,
}) => {
  const { t } = useI18n();
  const [expandedTurns, setExpandedTurns] = useState<Record<string, boolean>>({});
  const stage = stages[currentStageIndex];
  const stageStandings = computeStageStandings(stage, players);
  const overallStandings =
    mode === 'rally' ? computeOverallStandings(stages, players, currentStageIndex) : null;
  const isLastStage = mode === 'single' || currentStageIndex >= RALLY_STAGE_COUNT - 1;
  const isGreenStage = mode === 'rally' && stage.stageNumber === 2;

  // Keep player card editing order consistent (matches setup order so cards don't jump while typing tokens!)
  const summaryByPlayer = new Map(stageStandings.map((s) => [s.player.id, s]));

  const adjustTokenField = (
    playerId: string,
    current: TokenBreakdown,
    field: keyof TokenBreakdown,
    delta: number
  ) => {
    const nextVal = Math.max(0, (current[field] ?? 0) + delta);
    onUpdateTokens(playerId, { ...current, [field]: nextVal });
  };

  const setManualTokens = (playerId: string, current: TokenBreakdown, rawValue: string) => {
    const parsed = rawValue === '' ? 0 : Math.max(0, parseInt(rawValue, 10) || 0);
    onUpdateTokens(playerId, { ...current, manual: parsed });
  };

  return (
    <>
      <section className="panel">
        <div className={`panel-header-strip ${isGreenStage ? '' : 'red-accent'}`}>
          <div>
            <h1
              className="panel-title"
              style={{ color: isGreenStage ? 'var(--rally-green-stage)' : 'var(--rally-red-deep)' }}
            >
              {t('stageEnd.title', { stage: t('stage.stageCode', { n: stage.stageNumber }) })}
            </h1>
            <p className="muted-note" style={{ marginTop: 2 }}>
              {t('stageEnd.subtitle')}
            </p>
          </div>
        </div>

        <div className="driver-list">
          {players.map((player) => {
            const summary = summaryByPlayer.get(player.id);
            if (!summary) return null;
            const colorMeta = CAR_COLOR_MAP[player.color];
            const isExpanded = Boolean(expandedTurns[player.id]);

            return (
              <article
                key={player.id}
                className="end-driver-card"
                style={{ borderLeftColor: colorMeta.hex }}
              >
                <div className="end-driver-summary">
                  <div className="driver-identity">
                    <span className={`rank-badge ${summary.position <= 3 ? `p${summary.position}` : ''}`}>
                      #{summary.position}
                    </span>
                    <CarIcon color={player.color} size={30} />
                    <div style={{ minWidth: 0 }}>
                      <div className="driver-name-label">
                        {player.name}
                        {summary.retired && <span className="tag-dnf">{t('results.retiredTag')}</span>}
                      </div>
                      <div className="time-math-row">
                        <span className="time-math-pill">
                          {t('stageEnd.rawTime')}: {formatTime(summary.rawTime)}
                        </span>
                        {!summary.retired && summary.shavedSeconds > 0 && (
                          <span className="time-math-pill minus">-{summary.shavedSeconds}s</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="chrono-display large" aria-label={t('stageEnd.finalTime')}>
                    {formatTime(summary.finalTime)}
                  </div>
                </div>

                {/* Expandable turns breakdown */}
                {summary.turns.length > 0 && (
                  <div>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      style={{ padding: '3px 6px', minHeight: 28, fontSize: '0.82rem' }}
                      onClick={() =>
                        setExpandedTurns((prev) => ({ ...prev, [player.id]: !prev[player.id] }))
                      }
                    >
                      {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                      {isExpanded ? t('stageEnd.hideTurns') : t('stageEnd.viewTurns')} ({summary.turnCount})
                    </button>
                    {isExpanded && (
                      <div className="turns-strip" style={{ marginTop: 6 }}>
                        {summary.turns.map((turn, idx) => (
                          <span key={turn.id} className="turn-chip" style={{ cursor: 'default' }}>
                            <span style={{ color: '#adb3a7' }}>#{idx + 1}</span>
                            <span style={{ color: GEAR_COLORS[turn.gear].lcd }}>
                              {t('setup.gearShort', { gear: turn.gear })}
                            </span>
                            <span>{GEAR_TIMES[turn.gear]}s</span>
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
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Second token controls */}
                <div className="token-controls-box">
                  <div className="token-manual-row">
                    <span
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontWeight: 800,
                        fontSize: '0.9rem',
                        letterSpacing: '0.03em',
                        textTransform: 'uppercase',
                        color: 'var(--ink-muted)',
                      }}
                    >
                      {t('stageEnd.tokensLabel')}
                    </span>
                    <label className="retire-toggle" title={t('stageEnd.retiredHint')}>
                      <input
                        type="checkbox"
                        checked={summary.retired}
                        onChange={(e) => onToggleRetired(player.id, e.target.checked)}
                      />
                      <span>{t('stageEnd.retired')}</span>
                    </label>
                  </div>

                  {!summary.retired && summary.turnTokensBalance !== 0 && (
                    <div className="time-math-row">
                      <span className="time-math-pill minus">
                        {t('stageEnd.tokensFromTurns', {
                          count:
                            summary.turnTokensBalance > 0
                              ? `+${summary.turnTokensBalance}`
                              : summary.turnTokensBalance,
                        })}
                      </span>
                      {summary.extraShavedSeconds > 0 && (
                        <span className="time-math-pill">
                          {t('stageEnd.tokensExtra', { count: summary.extraShavedSeconds })}
                        </span>
                      )}
                    </div>
                  )}

                  {!summary.retired && (
                    <>
                      <div className="token-buttons-row">
                        {(
                          [
                            { field: 'minus1', label: '-1', cls: '' },
                            { field: 'minus3', label: '-3', cls: 't3' },
                            { field: 'minus5', label: '-5', cls: 't5' },
                          ] as const
                        ).map((tok) => (
                          <div key={tok.field} className="second-token-widget">
                            <span className={`second-token-disc ${tok.cls}`}>{tok.label}</span>
                            <div className="stepper-mini">
                              <button
                                type="button"
                                className="stepper-btn"
                                onClick={() => adjustTokenField(player.id, summary.tokens, tok.field, -1)}
                                aria-label={`-${tok.label}`}
                              >
                                −
                              </button>
                              <span className="stepper-val">{summary.tokens[tok.field]}</span>
                              <button
                                type="button"
                                className="stepper-btn"
                                onClick={() => adjustTokenField(player.id, summary.tokens, tok.field, 1)}
                                aria-label={`+${tok.label}`}
                              >
                                +
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="token-manual-row">
                        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', fontWeight: 600 }}>
                          <span>{t('stageEnd.manualLabel')}:</span>
                          <input
                            type="number"
                            inputMode="numeric"
                            min={0}
                            max={999}
                            className="manual-input"
                            value={summary.tokens.manual === 0 ? '' : summary.tokens.manual}
                            placeholder="0"
                            onChange={(e) => setManualTokens(player.id, summary.tokens, e.target.value)}
                          />
                        </label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span className="time-math-pill minus">
                            {t('stageEnd.shaved')}: -{summary.shavedSeconds}s
                          </span>
                          {summary.shavedSeconds > 0 && (
                            <button
                              type="button"
                              className="btn btn-ghost"
                              style={{ padding: '4px 8px', minHeight: 30, fontSize: '0.78rem' }}
                              onClick={() =>
                                onUpdateTokens(player.id, { minus1: 0, minus3: 0, minus5: 0, manual: 0 })
                              }
                            >
                              <RotateCcw size={13} />
                              {t('stageEnd.resetTokens')}
                            </button>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                  {summary.retired && (
                    <p className="muted-note" style={{ color: 'var(--rally-red-deep)' }}>
                      {t('stageEnd.retiredHint')}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        <p className="muted-note" style={{ marginTop: 10, fontSize: '0.78rem' }}>
          {t('stageEnd.zeroPenaltyNote')}
        </p>
      </section>

      {/* Stage ranking preview */}
      <section className="panel">
        <h2 className="section-subhead red">{t('stageEnd.rankingTitle')}</h2>
        <div className="standings-list">
          {stageStandings.map((row) => (
            <div key={row.player.id} className="standing-row">
              <div className="standing-left">
                <span className={`rank-badge ${row.position <= 3 ? `p${row.position}` : ''}`}>
                  #{row.position}
                </span>
                <CarIcon color={row.player.color} size={24} />
                <span style={{ fontWeight: 800, fontFamily: 'var(--font-display)', fontSize: '1.12rem' }}>
                  {row.player.name}
                  {row.retired && <span className="tag-dnf">{t('results.retiredTag')}</span>}
                </span>
              </div>
              <div className="standing-right">
                {row.gap > 0 ? (
                  <span className="gap-pill">{formatGap(row.gap)}</span>
                ) : (
                  <span className="gap-pill" style={{ color: 'var(--rally-green-stage)' }}>
                    {t('stageEnd.leader')}
                  </span>
                )}
                <span className="chrono-display" style={{ fontSize: '1.12rem', minWidth: 70, padding: '4px 8px' }}>
                  {formatTime(row.finalTime)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {overallStandings && (
          <div style={{ marginTop: 16 }}>
            <h2 className="section-subhead">{t('stageEnd.overallTitle')}</h2>
            <div className="standings-list">
              {overallStandings.map((row) => (
                <div key={row.player.id} className="standing-row">
                  <div className="standing-left">
                    <span className={`rank-badge ${row.position <= 3 ? `p${row.position}` : ''}`}>
                      #{row.position}
                    </span>
                    <CarIcon color={row.player.color} size={24} />
                    <span style={{ fontWeight: 800, fontFamily: 'var(--font-display)', fontSize: '1.12rem' }}>
                      {row.player.name}
                    </span>
                  </div>
                  <div className="standing-right">
                    {row.gap > 0 && <span className="gap-pill">{formatGap(row.gap)}</span>}
                    <span className="chrono-display" style={{ fontSize: '1.12rem', minWidth: 70, padding: '4px 8px' }}>
                      {formatTime(row.totalTime)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Actions */}
      <div className="divider-row" style={{ marginTop: 2 }}>
        <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={onBackToTurns}>
          <ArrowLeft size={18} />
          {t('stageEnd.editTurns')}
        </button>
        <button
          type="button"
          className={`btn ${isLastStage ? 'btn-primary' : 'btn-green'}`}
          style={{ flex: 1.6 }}
          onClick={onAdvanceStage}
        >
          {isLastStage ? (
            <>
              <Trophy size={19} />
              {t('stageEnd.viewFinalResults')}
            </>
          ) : (
            <>
              {t('stageEnd.nextStage', {
                stage: t('stage.stageCode', { n: stage.stageNumber + 1 }),
              })}
              <ArrowRight size={19} />
            </>
          )}
        </button>
      </div>
    </>
  );
};
