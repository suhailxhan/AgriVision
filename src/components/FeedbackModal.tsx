import { useState } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';
import type { FeedbackTargetType } from '../types.ts';

interface FeedbackModalProps {
  isOpen: boolean;
  targetType: FeedbackTargetType;
  targetId: string;
  targetLabel: string;
  onClose: () => void;
  onSubmit: (targetType: FeedbackTargetType, targetId: string, message: string) => Promise<void>;
}

export function FeedbackModal({
  isOpen,
  targetType,
  targetId,
  targetLabel,
  onClose,
  onSubmit,
}: FeedbackModalProps) {
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (trimmed.length < 5) {
      setError('Please enter at least 5 characters of feedback.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(targetType, targetId, trimmed);
      setMessage('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit feedback right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D2B24]/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
    >
      <div className="relative w-full max-w-lg bg-white rounded-3xl border border-[#E4EAE4] shadow-2xl p-6 space-y-5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close feedback dialog"
          className="absolute top-4 right-4 p-2 rounded-xl text-[#66756B] hover:text-[#174B38] hover:bg-[#F7F7F0] transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#2F7D50]/12 text-[#2F7D50] flex items-center justify-center">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h2 id="feedback-modal-title" className="text-lg font-bold text-[#174B38]">
              Report an Issue or Suggestion
            </h2>
            <p className="text-xs text-[#66756B] line-clamp-1">{targetLabel}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="feedback-message" className="block text-sm font-medium text-[#1D2B24] mb-1.5">
              Share what needs updating or how this guidance worked in your field
            </label>
            <textarea
              id="feedback-message"
              rows={4}
              maxLength={1000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="e.g., Local label lists a different pre-harvest interval for our region..."
              className="w-full rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 px-3.5 py-2.5 text-sm text-[#1D2B24] focus:outline-none focus:ring-2 focus:ring-[#2F7D50]"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs text-[#B94343] font-medium">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#E4EAE4] text-sm font-medium text-[#66756B] hover:text-[#1D2B24] transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#2F7D50] hover:bg-[#174B38] text-white text-sm font-semibold transition cursor-pointer disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Sending...' : 'Submit Report'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
