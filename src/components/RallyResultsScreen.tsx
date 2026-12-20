import React from 'react';
import { ArrowLeft, RotateCcw, Settings, Trophy } from 'lucide-react';
import { formatGap, formatTime } from '../constants';
import { useI18n } from '../i18n';
import type { GameMode, Player, StageData } from '../types';
import { computeOverallStandings } from '../utils/scoring';
import { CarIcon } from './CarIcon';

interface RallyResultsScreenProps {
  mode: GameMode;
  players: Player[];
  stages: StageData[];
  onBackToLastStage: () => void;
  onRematch: () => void;
  onNewSetup: () => void;
}

export const RallyResultsScreen: React.FC<RallyResultsScreenProps> = ({
  mode,
  players,
  stages,
  onBackToLastStage,
  onRematch,
  onNewSetup,
}) => {
  const { t } = useI18n();
  const standings = computeOverallStandings(stages, players);
  const winners = standings.filter((r) => r.position === 1);
  const hasRetired = standings.some((r) => r.hasRetired);

  return (
    <>
      {/* Winner Hero Banner (inspired by rulebook p. 23 "Crowning the winner!") */}
      <section className="winner-hero">
        <Trophy size={44} color="#b38d00" fill="#f6d549" />
        <h1 className="winner-title">
          {winners.length > 1 ? t('results.tieNotice') : t('results.winnerBanner')}
        </h1>
        <p className="muted-note">
          {mode === 'single' ? t('results.winnerSubtitleSingle') : t('results.winnerSubtitleRally')}
        </p>
        <div className="winner-names">
          {winners.map((w) => (
            <span
              key={w.player.id}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <CarIcon color={w.player.color} size={34} />
              <span>{w.player.name}</span>
            </span>
          ))}
        </div>
        {winners[0] && (
          <div className="chrono-display champion">{formatTime(winners[0].totalTime)}</div>
        )}
      </section>

      {/* Official Rally Sheet Breakdown Table (styled after PDF p. 31) */}
      <section className="panel">
        <div className="panel-header-strip red-accent">
          <h2 className="panel-title">{t('results.rallySheetTitle')}</h2>
          <span className="muted-note" style={{ fontWeight: 700 }}>
            {mode === 'single' ? t('setup.singleStage') : t('setup.rally')}
          </span>
        </div>

        <div className="rally-sheet-wrap">
          <table className="rally-sheet-table">
            <thead>
              <tr>
                <th>{t('results.posCol')}</th>
                <th style={{ textAlign: 'left' }}>{t('results.driverCol')}</th>
                {stages.map((s) => (
                  <th
                    key={s.stageNumber}
                    className={s.stageNumber === 2 ? 'stage-col-green' : 'stage-col-red'}
                  >
                    {t('results.stageShort', { n: s.stageNumber })}
                  </th>
                ))}
                <th className="total-col">{t('results.totalCol')}</th>
                <th>{t('results.gapCol')}</th>
              </tr>
            </thead>
            <tbody>
              {standings.map((row) => (
                <tr key={row.player.id} className={row.position === 1 ? 'winner-row' : undefined}>
                  <td>
                    <span className={`rank-badge ${row.position <= 3 ? `p${row.position}` : ''}`}>
                      #{row.position}
                    </span>
                  </td>
                  <td className="driver-cell">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <CarIcon color={row.player.color} size={24} />
                      <span>{row.player.name}</span>
                    </span>
                  </td>
                  {row.stageSummaries.map((ss, idx) => (
                    <td key={idx} className="chrono-cell">
                      <div>
                        {ss ? formatTime(ss.finalTime) : '—'}
                        {ss?.retired && <span className="tag-dnf">{t('results.retiredTag')}</span>}
                      </div>
                      {ss && !ss.retired && ss.shavedSeconds > 0 && (
                        <div style={{ fontSize: '0.7rem', color: 'var(--rally-blue)', fontWeight: 600 }}>
                          {t('results.tokensShaved', { seconds: ss.shavedSeconds })}
                        </div>
                      )}
                    </td>
                  ))}
                  <td className="total-cell">{formatTime(row.totalTime)}</td>
                  <td className="chrono-cell" style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
                    {formatGap(row.gap)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {hasRetired && (
          <p className="muted-note" style={{ marginTop: 10, fontSize: '0.8rem' }}>
            {t('results.retiredFootnote')}
          </p>
        )}
      </section>

      {/* Actions */}
      <div className="divider-row">
        <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={onBackToLastStage}>
          <ArrowLeft size={18} />
          {t('results.backToLastStage')}
        </button>
        <button type="button" className="btn btn-green" style={{ flex: 1.2 }} onClick={onRematch}>
          <RotateCcw size={18} />
          {t('results.rematch')}
        </button>
        <button type="button" className="btn btn-primary" style={{ flex: 1.2 }} onClick={onNewSetup}>
          <Settings size={18} />
          {t('results.newSetup')}
        </button>
      </div>
    </>
  );
};
