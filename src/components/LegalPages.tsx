import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import type { AppView, FeedbackTargetType } from '../types.ts';

interface LegalPagesProps {
  view: 'privacy' | 'terms' | 'about' | 'contact';
  onBack: (view: AppView) => void;
  onSubmitInquiry: (targetType: FeedbackTargetType, targetId: string, message: string) => Promise<void>;
}

export function LegalPages({ view, onBack, onSubmitInquiry }: LegalPagesProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || message.trim().length < 5) {
      setError('Please enter your name, email, and a message (at least 5 characters).');
      return;
    }
    setError(null);
    setSending(true);
    try {
      await onSubmitInquiry(
        'general',
        'contact-form',
        `Inquiry from ${name.trim()} (${email.trim()}): ${message.trim()}`
      );
      setSent(true);
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send your message right now.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <button
        type="button"
        onClick={() => onBack('landing')}
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#2F7D50] hover:text-[#174B38] transition cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      {view === 'privacy' && (
        <article className="bg-white rounded-3xl border border-[#E4EAE4] p-6 sm:p-10 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-7 h-7 text-[#2F7D50]" />
            <h1 className="text-3xl font-bold text-[#174B38]">Privacy Policy</h1>
          </div>
          <p className="text-xs text-[#66756B]">Last updated: March 2026</p>

          <section className="space-y-2 text-sm text-[#1D2B24] leading-relaxed">
            <h2 className="text-lg font-semibold text-[#174B38]">1. Information we store</h2>
            <p className="text-[#66756B]">
              When you sign in with Google, AgriSage stores your display name, verified email address, farm profile details, crop advisories, saved bookmarks, learning progress, and submitted feedback strictly under your account. When using one of the interactive demo accounts, changes are kept locally in your current browser session.
            </p>
          </section>

          <section className="space-y-2 text-sm text-[#1D2B24] leading-relaxed">
            <h2 className="text-lg font-semibold text-[#174B38]">2. How we use your data</h2>
            <p className="text-[#66756B]">
              Your farm region, crop list, and symptom entries are used solely to display relevant crop-protection guidance and maintain your personal advisory history. We never sell personal farm records to third parties or advertisers.
            </p>
          </section>

          <section className="space-y-2 text-sm text-[#1D2B24] leading-relaxed">
            <h2 className="text-lg font-semibold text-[#174B38]">3. Security &amp; data access</h2>
            <p className="text-[#66756B]">
              Signed-in records are isolated per user ID through verified authentication and strict server-side access rules. You may remove individual advisories, clear saved bookmarks, or sign out at any time from your workspace.
            </p>
          </section>
        </article>
      )}

      {view === 'terms' && (
        <article className="bg-white rounded-3xl border border-[#E4EAE4] p-6 sm:p-10 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <Sprout className="w-7 h-7 text-[#2F7D50]" />
            <h1 className="text-3xl font-bold text-[#174B38]">Terms of Service</h1>
          </div>
          <p className="text-xs text-[#66756B]">Last updated: March 2026</p>

          <section className="space-y-2 text-sm leading-relaxed">
            <h2 className="text-lg font-semibold text-[#174B38]">1. Educational decision support</h2>
            <p className="text-[#66756B]">
              AgriSage provides educational guidance covering integrated pest management, organic practices, and responsible pesticide handling. Content does not constitute legal certification, medical advice, or a replacement for official product labels.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed">
            <h2 className="text-lg font-semibold text-[#174B38]">2. Label-first compliance</h2>
            <p className="text-[#66756B]">
              Before purchasing, mixing, or applying any crop-protection product, you agree to read and comply with the manufacturer&apos;s printed label, local registration laws, personal protective equipment requirements, pre-harvest intervals (PHI), and re-entry intervals (REI).
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed">
            <h2 className="text-lg font-semibold text-[#174B38]">3. Responsible use</h2>
            <p className="text-[#66756B]">
              Users agree not to submit harmful, unlawful, or deceptive content through advisory notes or feedback forms. Demo accounts contain illustrative agricultural records for exploration.
            </p>
          </section>
        </article>
      )}

      {view === 'about' && (
        <article className="bg-white rounded-3xl border border-[#E4EAE4] p-6 sm:p-10 shadow-sm space-y-6">
          <h1 className="text-3xl font-bold text-[#174B38]">About AgriSage</h1>
          <p className="text-base text-[#66756B] leading-relaxed">
            AgriSage was created to bridge the gap between complex agricultural safety regulations and practical day-to-day farming. Our mission is to help growers protect harvests while safeguarding pollinators, waterways, soil biology, and worker health.
          </p>
          <div className="grid sm:grid-cols-3 gap-4 pt-2">
            {[
              {
                title: 'Safety First',
                desc: 'We surface PPE, PHI, and REI reminders alongside every pesticide reference—never relying on color alone to imply safety.',
              },
              {
                title: 'Organic Awareness',
                desc: 'Non-chemical cultural practices, biological controls, and soil-health habits always lead our recommendations.',
              },
              {
                title: 'Transparent Sources',
                desc: 'Entries show source names, verification dates, and direct links to official regulatory factsheets.',
              },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl bg-[#F7F7F0] border border-[#E4EAE4] p-5 space-y-2">
                <h2 className="text-base font-bold text-[#174B38]">{item.title}</h2>
                <p className="text-xs text-[#66756B] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </article>
      )}

      {view === 'contact' && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <div className="md:col-span-2 bg-[#174B38] text-white rounded-3xl p-7 space-y-6 shadow-md">
            <div className="space-y-2">
              <h1 className="text-2xl font-bold">Contact &amp; Support</h1>
              <p className="text-sm text-[#A7D7A8]">
                Have a question about safety data, organic guides, or farm records? Reach our advisory support team.
              </p>
            </div>
            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#D7E8A2] shrink-0 mt-0.5" />
                <span>support@agrisage.local</span>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#D7E8A2] shrink-0 mt-0.5" />
                <span>Mon–Fri · 08:00–17:00 Local Extension Hours</span>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#D7E8A2] shrink-0 mt-0.5" />
                <span>AgriSage Agricultural Extension Desk</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-3 bg-white rounded-3xl border border-[#E4EAE4] p-7 shadow-sm">
            {sent ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-8">
                <CheckCircle2 className="w-12 h-12 text-[#2F7D50]" />
                <h2 className="text-xl font-bold text-[#174B38]">Message received</h2>
                <p className="text-sm text-[#66756B]">
                  Thank you for writing in. Your note has been logged with our support desk.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-2 px-4 py-2 rounded-xl border border-[#E4EAE4] text-sm font-semibold text-[#174B38] hover:border-[#2F7D50] cursor-pointer"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <h2 className="text-lg font-bold text-[#174B38]">Send an inquiry</h2>
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-[#1D2B24] mb-1">
                    Full name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D50]"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-sm font-medium text-[#1D2B24] mb-1">
                    Email address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D50]"
                  />
                </div>
                <div>
                  <label htmlFor="contact-msg" className="block text-sm font-medium text-[#1D2B24] mb-1">
                    Message
                  </label>
                  <textarea
                    id="contact-msg"
                    rows={4}
                    maxLength={800}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can we help?"
                    className="w-full rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D50]"
                  />
                </div>
                {error && (
                  <p role="alert" className="text-xs font-medium text-[#B94343]">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2F7D50] hover:bg-[#174B38] text-white text-sm font-semibold transition cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  <span>{sending ? 'Sending...' : 'Send Message'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
