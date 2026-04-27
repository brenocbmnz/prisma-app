import { type ReactNode, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ModalProps {
  aberto: boolean;
  titulo: string;
  descricao?: string;
  onClose: () => void;
  children: ReactNode;
  largura?: 'md' | 'lg';
}

const modalRoot = typeof document !== 'undefined' ? document.body : null;

export function Modal({ aberto, onClose, titulo, descricao, children, largura = 'md' }: ModalProps) {
  useEffect(() => {
    if (!aberto) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [aberto, onClose]);

  if (!aberto || !modalRoot) {
    return null;
  }

  return createPortal(
    <div className="modal__overlay" role="dialog" aria-modal="true">
      <div className={`modal__container modal__container--${largura}`}>
        <header className="modal__header">
          <div>
            <h2>{titulo}</h2>
            {descricao ? <p className="modal__description">{descricao}</p> : null}
          </div>
          <button type="button" className="modal__close" onClick={onClose} aria-label="Fechar">
            <X size={20} />
          </button>
        </header>
        <div className="modal__content">{children}</div>
      </div>
    </div>,
    modalRoot
  );
}
