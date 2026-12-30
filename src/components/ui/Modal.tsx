import { useEffect, useRef, type ReactNode } from 'react';

import { Icon } from '../icons/Icon';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** A small focus-managed dialog: Escape closes, focus starts inside. */
export function Modal({ title, onClose, children }: ModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal__header">
          <h2 id="modal-title" style={{ fontSize: 'var(--text-xl)' }}>
            {title}
          </h2>
          <button ref={closeRef} className="icon-btn" onClick={onClose} aria-label="Close dialog">
            <Icon name="cross" size={18} />
          </button>
        </div>
        <div className="modal__body">{children}</div>
      </div>
    </div>
  );
}
