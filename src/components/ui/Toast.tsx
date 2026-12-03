import React from 'react';
import { X } from 'lucide-react';
import { Badge, type BadgeTone } from './Badge';

export interface ToastMessage {
  id: string;
  tone: BadgeTone;
  text: string;
}

export const ToastRegion: React.FC<{
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;
  return (
    <div
      aria-live="polite"
      className="fixed right-4 bottom-20 z-50 flex flex-col gap-2 sm:bottom-6"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className="flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 py-3 shadow-[var(--shadow-md)]"
        >
          <Badge tone={t.tone}>{t.tone.toUpperCase()}</Badge>
          <span className="text-sm font-medium text-white">{t.text}</span>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            aria-label="Dismiss notification"
            className="ml-2 text-[var(--text-secondary)] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
