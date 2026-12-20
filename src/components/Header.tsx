import React from 'react';
import { HelpCircle, RotateCcw } from 'lucide-react';
import { useI18n } from '../i18n';
import type { GameMode, Screen } from '../types';

interface HeaderProps {
  screen: Screen;
  mode: GameMode;
  stageNumber: number;
  totalStages: number;
  onOpenHelp: () => void;
  onRequestReset: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  screen,
  mode,
  stageNumber,
  totalStages,
  onOpenHelp,
  onRequestReset,
}) => {
  const { lang, setLang, t } = useI18n();

  const isStageGreen = mode === 'rally' && stageNumber === 2 && (screen === 'stage-active' || screen === 'stage-end');

  return (
    <header className="top-banner">
      <div className="top-banner-inner">
        <div className="brand-plate" aria-label="Rallyman DIRT">
          <span className="brand-main">{t('app.brandMain')}</span>
          <span className="brand-accent">{t('app.brandAccent')}</span>
        </div>

        <div className="header-controls">
          {screen !== 'setup' && screen !== 'results' && (
            <span className={`stage-pill ${isStageGreen ? 'stage-green' : ''}`}>
              {mode === 'single'
                ? t('stage.singleBadge')
                : t('stage.rallyBadge', { current: stageNumber, total: totalStages })}
            </span>
          )}

          <div className="lang-toggle" role="group" aria-label="Language">
            {(['es', 'en', 'fr'] as const).map((code) => (
              <button
                key={code}
                type="button"
                className={`lang-btn ${lang === code ? 'active' : ''}`}
                onClick={() => setLang(code)}
                aria-pressed={lang === code}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="icon-btn-header"
            onClick={onOpenHelp}
            title={t('app.priorityHelp')}
            aria-label={t('app.priorityHelp')}
          >
            <HelpCircle size={18} />
          </button>

          {screen !== 'setup' && (
            <button
              type="button"
              className="icon-btn-header"
              onClick={onRequestReset}
              title={t('app.newGame')}
              aria-label={t('app.newGame')}
            >
              <RotateCcw size={17} />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
