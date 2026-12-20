import React, { useState } from 'react';
import { Check, Flag, Play, Trophy } from 'lucide-react';
import { CAR_COLORS, CAR_COLOR_MAP, GEAR_COLORS, GEAR_LIST, GEAR_TIMES } from '../constants';
import { useI18n } from '../i18n';
import type { CarColor, GameMode, Player } from '../types';
import { CarIcon } from './CarIcon';

interface SetupScreenProps {
  initialMode?: GameMode;
  initialPlayers?: Player[];
  onStart: (mode: GameMode, players: Player[]) => void;
}

const DEFAULT_COLORS: CarColor[] = CAR_COLORS.map((c) => c.id);

export const SetupScreen: React.FC<SetupScreenProps> = ({
  initialMode = 'rally',
  initialPlayers,
  onStart,
}) => {
  const { t } = useI18n();
  const [mode, setMode] = useState<GameMode>(initialMode);
  const [playerCount, setPlayerCount] = useState<number>(initialPlayers?.length ?? 2);
  const [draftPlayers, setDraftPlayers] = useState<{ id: string; name: string; color: CarColor }[]>(() => {
    const slots = DEFAULT_COLORS.map((defaultColor, idx) => {
      const existing = initialPlayers?.[idx];
      return {
        id: existing?.id ?? `p-${idx + 1}`,
        name: existing?.name ?? '',
        color: existing?.color ?? defaultColor,
      };
    });
    // Ensure unique colors across all 6 slots
    const used = new Set<CarColor>();
    return slots.map((slot) => {
      if (!used.has(slot.color)) {
        used.add(slot.color);
        return slot;
      }
      const fallback = DEFAULT_COLORS.find((c) => !used.has(c)) ?? slot.color;
      used.add(fallback);
      return { ...slot, color: fallback };
    });
  });

  const activePlayers = draftPlayers.slice(0, playerCount);

  const handleColorPick = (slotIndex: number, targetColor: CarColor) => {
    setDraftPlayers((prev) => {
      const next = prev.map((p) => ({ ...p }));
      const currentColor = next[slotIndex].color;
      if (currentColor === targetColor) return prev;
      const otherIdx = next.findIndex((p, idx) => idx !== slotIndex && p.color === targetColor);
      if (otherIdx !== -1) {
        next[otherIdx].color = currentColor;
      }
      next[slotIndex].color = targetColor;
      return next;
    });
  };

  const handleNameChange = (slotIndex: number, value: string) => {
    setDraftPlayers((prev) => prev.map((p, idx) => (idx === slotIndex ? { ...p, name: value } : p)));
  };

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    const finalPlayers: Player[] = activePlayers.map((p, idx) => ({
      id: p.id,
      name: p.name.trim() || t('setup.driverPlaceholder', { n: idx + 1 }),
      color: p.color,
    }));
    onStart(mode, finalPlayers);
  };

  return (
    <form className="panel" onSubmit={handleStart}>
      <div className="panel-header-strip">
        <h1 className="panel-title">{t('setup.title')}</h1>
        <span className="muted-note" style={{ fontWeight: 600 }}>
          {t('app.subtitle')}
        </span>
      </div>

      {/* Mode Selection */}
      <section style={{ marginBottom: 18 }}>
        <h2 className="section-subhead">{t('setup.modeLabel')}</h2>
        <div className="mode-grid">
          <button
            type="button"
            className={`mode-card ${mode === 'single' ? 'active' : ''}`}
            onClick={() => setMode('single')}
            aria-pressed={mode === 'single'}
          >
            <span className="mode-card-title">
              <Flag size={18} color={mode === 'single' ? '#b33118' : '#55574c'} />
              {t('setup.singleStage')}
            </span>
            <span className="mode-card-desc">{t('setup.singleStageDesc')}</span>
          </button>

          <button
            type="button"
            className={`mode-card rally-mode ${mode === 'rally' ? 'active' : ''}`}
            onClick={() => setMode('rally')}
            aria-pressed={mode === 'rally'}
          >
            <span className="mode-card-title">
              <Trophy size={18} color={mode === 'rally' ? '#5d8e33' : '#55574c'} />
              {t('setup.rally')}
            </span>
            <span className="mode-card-desc">{t('setup.rallyDesc')}</span>
          </button>
        </div>
      </section>

      {/* Player Count */}
      <section style={{ marginBottom: 18 }}>
        <h2 className="section-subhead">{t('setup.playersCountLabel')}</h2>
        <div className="count-selector" role="radiogroup" aria-label={t('setup.playersCountLabel')}>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <button
              key={n}
              type="button"
              className={`count-btn ${playerCount === n ? 'active' : ''}`}
              onClick={() => setPlayerCount(n)}
              aria-checked={playerCount === n}
              role="radio"
            >
              {n}
            </button>
          ))}
        </div>
      </section>

      {/* Drivers & Car Colors */}
      <section style={{ marginBottom: 18 }}>
        <h2 className="section-subhead">{t('setup.driversLabel')}</h2>
        <div className="drivers-setup-list">
          {activePlayers.map((driver, idx) => {
            const colorMeta = CAR_COLOR_MAP[driver.color];
            const activeColorsSet = new Set(activePlayers.map((p) => p.color));
            return (
              <div
                key={driver.id}
                className="driver-setup-row"
                style={{ borderLeftColor: colorMeta.hex }}
              >
                <div className="driver-input-wrap">
                  <CarIcon color={driver.color} size={32} />
                  <input
                    type="text"
                    className="driver-name-input"
                    value={driver.name}
                    placeholder={t('setup.driverPlaceholder', { n: idx + 1 })}
                    onChange={(e) => handleNameChange(idx, e.target.value)}
                    maxLength={22}
                    aria-label={t('setup.driverPlaceholder', { n: idx + 1 })}
                  />
                </div>
                <div className="color-picker-row" role="group" aria-label={t('setup.driversLabel')}>
                  {CAR_COLORS.map((c) => {
                    const isSelected = driver.color === c.id;
                    const isTakenByActive = !isSelected && activeColorsSet.has(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        className={`color-swatch ${isSelected ? 'selected' : ''} ${
                          isTakenByActive ? 'taken' : ''
                        }`}
                        style={{ backgroundColor: c.hex }}
                        onClick={() => handleColorPick(idx, c.id)}
                        title={t(`colors.${c.id}`)}
                        aria-label={`${t('setup.driverPlaceholder', { n: idx + 1 })} - ${t(`colors.${c.id}`)}`}
                        aria-pressed={isSelected}
                      >
                        {isSelected && <Check size={16} strokeWidth={3} color={c.textOnColor} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <p className="muted-note" style={{ marginTop: 8 }}>
          {t('setup.swapColorHint')}
        </p>
      </section>

      {/* Gear Time Reference Strip */}
      <section style={{ marginBottom: 20 }}>
        <h2 className="section-subhead red">{t('setup.gearRefTitle')}</h2>
        <div className="gear-ref-grid">
          {GEAR_LIST.map((g) => (
            <div key={g} className="gear-card-mini">
              <div className="gear-card-mini-time">{GEAR_TIMES[g]}s</div>
              <div
                className="gear-card-mini-num"
                style={{ color: GEAR_COLORS[g].lcd, textShadow: `0 0 8px ${GEAR_COLORS[g].glow}` }}
              >
                {g}
              </div>
            </div>
          ))}
        </div>
      </section>

      <button type="submit" className="btn btn-primary btn-full">
        <Play size={20} fill="currentColor" />
        {t('setup.startButton')}
      </button>
      <p className="muted-note" style={{ textAlign: 'center', marginTop: 8 }}>
        {t('setup.resumeHint')}
      </p>
    </form>
  );
};
