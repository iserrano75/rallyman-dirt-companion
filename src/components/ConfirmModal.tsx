import React from 'react';
import { X } from 'lucide-react';
import { useI18n } from '../i18n';

interface ConfirmModalProps {
  title: string;
  body: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  title,
  body,
  confirmLabel,
  onConfirm,
  onCancel,
}) => {
  const { t } = useI18n();

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" onClick={onCancel}>
      <div className="modal-sheet" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button type="button" className="modal-close-btn" onClick={onCancel} aria-label={t('app.close')}>
            <X size={18} />
          </button>
        </div>
        <p style={{ margin: '0 0 18px', lineHeight: 1.45, color: 'var(--ink)' }}>{body}</p>
        <div className="divider-row" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            {t('app.cancel')}
          </button>
          <button type="button" className="btn btn-primary" onClick={onConfirm}>
            {confirmLabel ?? t('app.confirm')}
          </button>
        </div>
      </div>
    </div>
  );
};
