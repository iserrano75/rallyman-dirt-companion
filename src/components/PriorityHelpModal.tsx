import React from 'react';
import { CornerUpRight, Flag, Gauge, Route, X } from 'lucide-react';
import { useI18n } from '../i18n';

interface PriorityHelpModalProps {
  onClose: () => void;
}

export const PriorityHelpModal: React.FC<PriorityHelpModalProps> = ({ onClose }) => {
  const { t } = useI18n();

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{t('priority.title')}</h2>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label={t('app.close')}
          >
            <X size={18} />
          </button>
        </div>

        <div className="priority-banner">{t('priority.ruleBanner')}</div>
        <p className="muted-note" style={{ marginBottom: 14 }}>
          {t('priority.intro')}
        </p>

        <div className="priority-rules-list">
          <div className="priority-rule-card dist">
            <div className="priority-rule-icon">
              <Route size={20} />
            </div>
            <div>
              <h3 className="priority-rule-heading">{t('priority.distanceTitle')}</h3>
              <p className="priority-rule-text">{t('priority.distanceBody')}</p>
            </div>
          </div>

          <div className="priority-rule-card speed">
            <div className="priority-rule-icon">
              <Gauge size={20} />
            </div>
            <div>
              <h3 className="priority-rule-heading">{t('priority.speedTitle')}</h3>
              <p className="priority-rule-text">{t('priority.speedBody')}</p>
            </div>
          </div>

          <div className="priority-rule-card pos">
            <div className="priority-rule-icon">
              <CornerUpRight size={20} />
            </div>
            <div>
              <h3 className="priority-rule-heading">{t('priority.positionTitle')}</h3>
              <p className="priority-rule-text">{t('priority.positionBody')}</p>
            </div>
          </div>
        </div>

        <div className="priority-start-box">
          <div className="priority-start-title">
            <Flag size={15} />
            {t('priority.startTitle')}
          </div>
          <p className="muted-note" style={{ fontSize: '0.83rem' }}>
            {t('priority.startBody')}
          </p>
          <p className="muted-note" style={{ fontSize: '0.78rem', fontStyle: 'italic', marginTop: 4 }}>
            {t('priority.startGearNote')}
          </p>
        </div>

        <button type="button" className="btn btn-primary btn-full" style={{ marginTop: 14 }} onClick={onClose}>
          {t('app.close')}
        </button>
      </div>
    </div>
  );
};
