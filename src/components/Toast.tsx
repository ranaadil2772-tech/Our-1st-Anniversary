import React from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'error';
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  if (!toast) return null;

  return (
    <div
      className="fixed top-16 right-4 z-50 max-w-sm bg-[#2D0912] text-[#FFF8F3] border border-[#E8C99B]/40 rounded-xl shadow-xl px-4 py-3 flex items-start gap-3 transition-all"
      role="status"
      aria-live="polite"
    >
      {toast.type === 'success' ? (
        <CheckCircle2 className="w-5 h-5 text-[#E8C99B] shrink-0 mt-0.5" />
      ) : (
        <AlertCircle className="w-5 h-5 text-[#F87171] shrink-0 mt-0.5" />
      )}
      <p className="text-sm leading-snug flex-1">{toast.text}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss message"
        className="text-[#E8C99B]/80 hover:text-[#FFF8F3] min-w-[28px] min-h-[28px] flex items-center justify-center rounded-md"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
