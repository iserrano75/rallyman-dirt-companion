import React, { useState } from 'react';
import { Minus, Plus, Check, X } from 'lucide-react';
import { CAR_COLOR_MAP, GEAR_COLORS, GEAR_LIST, GEAR_TIMES } from '../constants';
import { useI18n } from '../i18n';
import type { Gear, Player, StageData } from '../types';
import { calculateStageTokenBalance, getPlayerTurns } from '../utils/scoring';
import { CarIcon } from './CarIcon';

interface NewTurnModalProps {
  players: Player[];
  stage: StageData;
  suggestedPlayerId: string;
  onSave: (playerId: string, gear: Gear, secondTokensDelta: number) => void;
  onClose: () => void;
}

export const NewTurnModal: React.FC<NewTurnModalProps> = ({
  players,
  stage,
  suggestedPlayerId,
  onSave,
  onClose,
}) => {
  const { t } = useI18n();
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>(suggestedPlayerId);
  const [selectedGear, setSelectedGear] = useState<Gear | null>(null);
  const [tokensDelta, setTokensDelta] = useState<number>(0);

  const currentTokenBalance = selectedPlayerId
    ? calculateStageTokenBalance(stage, selectedPlayerId)
    : 0;
  const projectedBalance = currentTokenBalance + tokensDelta;

  const formatDeltaStatus = (delta: number): string => {
    if (delta === 0) return t('turnModal.tokensDeltaZero');
    if (delta === 1) return t('turnModal.tokensDeltaGain_one');
    if (delta > 1) return t('turnModal.tokensDeltaGain', { n: delta });
    if (delta === -1) return t('turnModal.tokensDeltaSpend_one');
    return t('turnModal.tokensDeltaSpend', { n: delta });
  };

  const handleSubmit = () => {
    if (!selectedPlayerId || !selectedGear) return;
    onSave(selectedPlayerId, selectedGear, tokensDelta);
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{t('turnModal.title')}</h2>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label={t('app.close')}>
            <X size={18} />
          </button>
        </div>

        {/* Step 1: Select Driver */}
        <section style={{ marginBottom: 16 }}>
          <h3 className="section-subhead">{t('turnModal.selectPlayer')}</h3>
          <div className="player-select-grid">
            {players.map((p) => {
              const colorMeta = CAR_COLOR_MAP[p.color];
              const isSelected = selectedPlayerId === p.id;
              const turnCount = getPlayerTurns(stage, p.id).length;
              const isSuggested = p.id === suggestedPlayerId && players.length > 1;
              return (
                <button
                  key={p.id}
                  type="button"
                  className={`player-pick-btn ${isSelected ? 'selected' : ''}`}
                  style={
                    isSelected
                      ? {
                          borderColor: colorMeta.hex,
                          backgroundColor: colorMeta.lightBg,
                        }
                      : undefined
                  }
                  onClick={() => setSelectedPlayerId(p.id)}
                  aria-pressed={isSelected}
                >
                  <CarIcon color={p.color} size={26} />
                  <div style={{ minWidth: 0 }}>
                    <div className="player-pick-name">{p.name}</div>
                    <div className="player-pick-sub">
                      {t('stage.turnsLogged', { count: turnCount })}
                      {isSuggested ? ` · ${t('turnModal.suggestedNext')}` : ''}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 2: Select Ending Gear */}
        <section style={{ marginBottom: 18 }}>
          <h3 className="section-subhead red">{t('turnModal.selectGear')}</h3>
          <div className="gear-select-grid">
            {GEAR_LIST.map((gear) => {
              const gMeta = GEAR_COLORS[gear];
              const isSelected = selectedGear === gear;
              return (
                <button
                  key={gear}
                  type="button"
                  className={`gear-time-card ${isSelected ? 'selected' : ''}`}
                  style={{
                    borderColor: isSelected ? gMeta.lcd : undefined,
                    boxShadow: isSelected
                      ? `0 0 0 2px ${gMeta.lcd}, 0 6px 18px ${gMeta.glow}`
                      : undefined,
                  }}
                  onClick={() => setSelectedGear(gear)}
                  aria-pressed={isSelected}
                >
                  <span className="gear-card-clock">{gMeta.label}</span>
                  <span
                    className="gear-card-digit"
                    style={{ color: gMeta.lcd, textShadow: `0 0 12px ${gMeta.glow}` }}
                  >
                    {gear}
                  </span>
                  <span className="gear-card-sub">
                    {t('turnModal.secondsAdd', { seconds: GEAR_TIMES[gear] })}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 3: Second tokens gained (+) or spent (-) this turn */}
        <section style={{ marginBottom: 18 }}>
          <h3 className="section-subhead">{t('turnModal.selectTokens')}</h3>
          <div className="turn-token-box">
            <p className="muted-note" style={{ fontSize: '0.8rem', textAlign: 'center' }}>
              {t('turnModal.tokensHelp')}
            </p>

            <div className="turn-token-stepper">
              <button
                type="button"
                className="turn-token-btn minus"
                onClick={() => setTokensDelta((d) => d - 1)}
                aria-label="-1"
              >
                <Minus size={22} strokeWidth={2.8} />
              </button>

              <div className="turn-token-readout">
                <span
                  className={`turn-token-value ${
                    tokensDelta > 0 ? 'gain' : tokensDelta < 0 ? 'spend' : ''
                  }`}
                >
                  {tokensDelta > 0 ? `+${tokensDelta}` : tokensDelta}
                </span>
                <span className="turn-token-status">{formatDeltaStatus(tokensDelta)}</span>
              </div>

              <button
                type="button"
                className="turn-token-btn plus"
                onClick={() => setTokensDelta((d) => d + 1)}
                aria-label="+1"
              >
                <Plus size={22} strokeWidth={2.8} />
              </button>
            </div>

            <div className="turn-token-quick-row">
              {[-3, -1, 0, 1, 3].map((step) => (
                <button
                  key={step}
                  type="button"
                  className={`turn-token-quick-chip ${step === 0 ? 'reset' : step > 0 ? 'gain' : 'spend'}`}
                  onClick={() => (step === 0 ? setTokensDelta(0) : setTokensDelta((d) => d + step))}
                >
                  {step === 0 ? '0' : step > 0 ? `+${step}` : step}
                </button>
              ))}
            </div>

            <div className="turn-token-balance-preview">
              <span>{t('turnModal.tokensCurrentBalance', { current: currentTokenBalance })}</span>
              <span aria-hidden="true">→</span>
              <strong style={{ color: projectedBalance < 0 ? 'var(--rally-red-deep)' : 'var(--rally-blue)' }}>
                {t('turnModal.tokensNewBalance', { next: projectedBalance })}
              </strong>
            </div>
          </div>
        </section>

        <div className="divider-row">
          <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose}>
            {t('app.cancel')}
          </button>
          <button
            type="button"
            className="btn btn-green"
            style={{ flex: 1.6 }}
            disabled={!selectedPlayerId || !selectedGear}
            onClick={handleSubmit}
          >
            <Check size={20} strokeWidth={2.8} />
            {t('turnModal.saveTurn')}
          </button>
        </div>
      </div>
    </div>
  );
};
