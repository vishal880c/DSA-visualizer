import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bug,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  HelpCircle,
  Lightbulb,
  Loader2,
  Lock,
  Mail,
  MessageSquare,
  Send,
  Star,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  FEEDBACK_MAX_MESSAGE,
  FEEDBACK_MAX_SUBJECT,
  submitFeedback,
  type FeedbackCategory,
} from '../../services/feedbackService';

const CONTACT_EMAIL = 'vishalkr3r@gmail.com';
const CONTACT_INSTAGRAM_HANDLE = 'vishalsah__';
const CONTACT_INSTAGRAM_URL = 'https://www.instagram.com/vishalsah__/';

type CopiedField = 'email' | 'instagram' | null;

const CATEGORY_OPTIONS: {
  id: FeedbackCategory;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'feedback', label: 'Feedback', icon: MessageSquare },
  { id: 'bug', label: 'Bug Report', icon: Bug },
  { id: 'feature', label: 'Feature Idea', icon: Lightbulb },
  { id: 'question', label: 'Question', icon: HelpCircle },
];

const InstagramIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

export const ContactSection: React.FC<{ standalone?: boolean }> = ({ standalone = false }) => {
  const { user, isAdmin } = useAuth();

  const [copiedField, setCopiedField] = useState<CopiedField>(null);
  const timerRef = useRef<number | null>(null);

  const [category, setCategory] = useState<FeedbackCategory>('feedback');
  const [rating, setRating] = useState<number>(5);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async (value: string, field: Exclude<CopiedField, null>) => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(value);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = value;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'absolute';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedField(field);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopiedField(null);
      }, 2000);
    } catch {
      // Ignore clipboard failures on restricted contexts
    }
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitSuccess(null);

    if (!user) {
      setFormError('Please sign in first to submit feedback.');
      return;
    }
    if (!subject.trim()) {
      setFormError('Please enter a subject for your feedback.');
      return;
    }
    if (!message.trim()) {
      setFormError('Please write your feedback message before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      await submitFeedback(user, {
        category,
        rating,
        subject,
        message,
      });
      setSubject('');
      setMessage('');
      setRating(5);
      setCategory('feedback');
      setSubmitSuccess('Thank you! Your feedback has been sent privately to Vishal.');
    } catch (err) {
      let friendly = 'Unable to submit feedback right now. Please try again.';
      if (err instanceof Error) {
        try {
          const parsed = JSON.parse(err.message) as { error?: string };
          if (parsed.error) {
            friendly = 'Could not save feedback. Please verify your session and try again.';
          }
        } catch {
          friendly = err.message;
        }
      }
      setFormError(friendly);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby="contact-with-me-heading"
      className="rounded-2xl border border-slate-200 dark:border-cyan-500/25 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-6 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800/80">
        <div className="space-y-1">
          {standalone ? (
            <h1
              id="contact-with-me-heading"
              className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
            >
              Contact with Me
            </h1>
          ) : (
            <h2
              id="contact-with-me-heading"
              className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white"
            >
              Contact with Me
            </h2>
          )}
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Have feedback, bug reports, or course ideas? Share feedback below or reach out via
            Email or Instagram.
          </p>
        </div>

        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
          Creator · <span className="text-cyan-600 dark:text-cyan-400">@vishal</span>
        </span>
      </div>

      {/* Direct Contact Channels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Email Contact */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#070b1a]/80 p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/12 border border-cyan-500/25 flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            </div>
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Email</div>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="block font-mono text-sm sm:text-base font-semibold text-slate-900 dark:text-white hover:text-cyan-600 dark:hover:text-cyan-300 transition-colors break-all"
              >
                {CONTACT_EMAIL}
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-cyan-500/60 text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <Mail className="w-3.5 h-3.5 shrink-0 text-cyan-500" />
              Open Mail App
            </a>
            <button
              type="button"
              onClick={() => void handleCopy(CONTACT_EMAIL, 'email')}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-cyan-500/50 text-xs font-medium transition-colors whitespace-nowrap"
            >
              {copiedField === 'email' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 shrink-0" />
                  <span>Copy Email</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Instagram Contact */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#070b1a]/80 p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-purple-500/12 border border-purple-500/25 flex items-center justify-center shrink-0">
              <InstagramIcon className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Instagram
              </div>
              <a
                href={CONTACT_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="block font-mono text-sm sm:text-base font-semibold text-slate-900 dark:text-white hover:text-purple-600 dark:hover:text-purple-300 transition-colors truncate"
              >
                @{CONTACT_INSTAGRAM_HANDLE}
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={CONTACT_INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              Open Instagram
            </a>
            <button
              type="button"
              onClick={() => void handleCopy(CONTACT_INSTAGRAM_HANDLE, 'instagram')}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-purple-500/50 text-xs font-medium transition-colors whitespace-nowrap"
            >
              {copiedField === 'instagram' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 shrink-0" />
                  <span>Copy Handle</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Platform Feedback Form (Submissions visible only to Admins) */}
      <form
        onSubmit={(e) => void handleSubmitFeedback(e)}
        className="pt-5 border-t border-slate-200 dark:border-slate-800/80 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Share Feedback
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Rate your experience, report a bug, or suggest new courses and topics.
              {user?.email && (
                <>
                  {' '}
                  · Signed in as{' '}
                  <span className="font-mono text-slate-700 dark:text-slate-300">{user.email}</span>
                </>
              )}
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-600 dark:text-cyan-400 whitespace-nowrap">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>{isAdmin ? 'View submissions in Admin Monitor' : 'Visible to admin only'}</span>
          </div>
        </div>

        {formError && (
          <div
            role="alert"
            className="p-3 rounded-xl border border-rose-500/35 bg-rose-500/10 text-xs text-rose-700 dark:text-rose-300 flex items-start justify-between gap-2.5"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
            <button
              type="button"
              onClick={() => setFormError(null)}
              aria-label="Dismiss error"
              className="p-0.5 shrink-0 hover:opacity-75"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {submitSuccess && (
          <div
            role="status"
            className="p-3 rounded-xl border border-emerald-500/35 bg-emerald-500/10 text-xs text-emerald-700 dark:text-emerald-300 flex items-start justify-between gap-2.5"
          >
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{submitSuccess}</span>
            </div>
            <button
              type="button"
              onClick={() => setSubmitSuccess(null)}
              aria-label="Dismiss confirmation"
              className="p-0.5 shrink-0 hover:opacity-75"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Category & Star Rating Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 space-y-1.5">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Category
            </span>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
              {CATEGORY_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = category === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(opt.id)}
                    className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'border-cyan-500 bg-cyan-500/12 text-cyan-700 dark:text-cyan-300'
                        : 'border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#070b1a] text-slate-700 dark:text-slate-300 hover:border-cyan-500/40'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Experience Rating
              </span>
              <span className="text-xs font-mono tabular-nums text-amber-600 dark:text-amber-400">
                {rating} / 5
              </span>
            </div>
            <div
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#070b1a] px-2.5 py-1 min-h-[40px]"
              role="group"
              aria-label="Rate your experience from 1 to 5 stars"
            >
              {[1, 2, 3, 4, 5].map((star) => {
                const filled = star <= rating;
                return (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Rate ${star} out of 5 stars`}
                    aria-pressed={rating === star}
                    onClick={() => setRating(star)}
                    className="p-1.5 rounded-md hover:bg-amber-500/10 transition-colors focus:outline-none focus:ring-1 focus:ring-amber-400"
                  >
                    <Star
                      className={`w-4 h-4 transition-colors ${
                        filled
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-400 dark:text-slate-600'
                      }`}
                    />
                  </button>
                );
              })}
              <span className="ml-auto text-[11px] text-slate-500 dark:text-slate-400 pr-1">
                {rating === 5
                  ? 'Excellent'
                  : rating === 4
                    ? 'Great'
                    : rating === 3
                      ? 'Good'
                      : rating === 2
                        ? 'Needs work'
                        : 'Poor'}
              </span>
            </div>
          </div>
        </div>

        {/* Subject & Message */}
        <div className="space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="feedback-subject"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Subject
              </label>
              <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {subject.length} / {FEEDBACK_MAX_SUBJECT}
              </span>
            </div>
            <input
              id="feedback-subject"
              type="text"
              value={subject}
              maxLength={FEEDBACK_MAX_SUBJECT}
              onChange={(e) => {
                setSubject(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="e.g., Add more DP problems or report a UI bug..."
              className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#070b1a] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/40 transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="feedback-message"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Message
              </label>
              <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {message.length} / {FEEDBACK_MAX_MESSAGE}
              </span>
            </div>
            <textarea
              id="feedback-message"
              rows={4}
              value={message}
              maxLength={FEEDBACK_MAX_MESSAGE}
              onChange={(e) => {
                setMessage(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="Share detailed feedback, suggestions, or issues you encountered..."
              className="w-full px-3.5 py-2.5 text-base sm:text-sm rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#070b1a] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/40 transition-colors resize-y min-h-[108px]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="submit"
            disabled={submitting || !user}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>Submitting Feedback...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4 shrink-0" />
                <span>Submit Feedback</span>
              </>
            )}
          </button>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Submitted feedback is private and shown only to administrators.
          </p>
        </div>
      </form>
    </section>
  );
};
