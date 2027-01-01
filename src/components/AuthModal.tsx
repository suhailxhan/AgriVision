import { ShieldCheck, Sprout, UserCheck, X, ArrowRight, Loader2 } from 'lucide-react';
import { DEMO_ACCOUNTS } from '../data/seedData.ts';
import type { DemoAccountSeed } from '../types.ts';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectDemo: (account: DemoAccountSeed) => void;
  onGoogleSignIn: () => Promise<void>;
  googleLoading: boolean;
  authError: string | null;
  activeDemoId?: string;
}

export function AuthModal({
  isOpen,
  onClose,
  onSelectDemo,
  onGoogleSignIn,
  googleLoading,
  authError,
  activeDemoId,
}: AuthModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D2B24]/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="relative w-full max-w-2xl bg-white rounded-3xl border border-[#E4EAE4] shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign-in dialog"
          className="absolute top-4 right-4 p-2 rounded-xl text-[#66756B] hover:text-[#174B38] hover:bg-[#F7F7F0] transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#174B38] text-[#D7E8A2] flex items-center justify-center shadow-md">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <h2 id="auth-modal-title" className="text-2xl font-bold text-[#174B38]">
                Sign in to AgriSage
              </h2>
              <p className="text-sm text-[#66756B]">
                Choose a pre-seeded demo workspace or sync your farm with Google.
              </p>
            </div>
          </div>

          {authError && (
            <div
              role="alert"
              className="rounded-xl bg-[#B94343]/10 border border-[#B94343]/30 px-4 py-3 text-sm text-[#B94343]"
            >
              {authError}
            </div>
          )}

          {/* Google Sign-In for live cloud sync */}
          <div className="rounded-2xl bg-[#F7F7F0] border border-[#E4EAE4] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#2F7D50] mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[#1D2B24]">
                  Cloud-Synced Personal Account
                </p>
                <p className="text-xs text-[#66756B] mt-0.5">
                  Save your farm profile, crop advisories, bookmarks, and learning progress across sessions.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onGoogleSignIn}
              disabled={googleLoading}
              className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#174B38] hover:bg-[#2F7D50] text-white text-sm font-semibold transition cursor-pointer disabled:opacity-60"
            >
              {googleLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign in with Google</span>
              )}
            </button>
          </div>

          {/* Seeded Demo Accounts */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#174B38] flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#2F7D50]" />
                <span>Seeded Demo Accounts (One-Click Access)</span>
              </h3>
              <span className="text-xs text-[#66756B]">Interactive sandbox</span>
            </div>

            <div className="grid gap-3">
              {DEMO_ACCOUNTS.map((acct) => {
                const isActive = activeDemoId === acct.id;
                return (
                  <button
                    key={acct.id}
                    type="button"
                    onClick={() => onSelectDemo(acct)}
                    className={`group w-full text-left rounded-2xl border p-4 transition card-3d cursor-pointer ${
                      isActive
                        ? 'border-[#2F7D50] bg-[#A7D7A8]/15'
                        : 'border-[#E4EAE4] bg-white hover:border-[#2F7D50]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-[#2F7D50]/12 text-[#174B38] font-bold text-sm flex items-center justify-center shrink-0">
                          {acct.avatarInitials}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-[#1D2B24]">
                              {acct.displayName}
                            </span>
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#174B38]/10 text-[#174B38]">
                              {acct.roleLabel}
                            </span>
                          </div>
                          <p className="text-xs text-[#66756B] truncate mt-0.5">
                            {acct.email} · {acct.farm.name}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#2F7D50] group-hover:translate-x-1 transition shrink-0" />
                    </div>
                    <p className="text-xs text-[#66756B] mt-2">{acct.tagline}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#174B38] font-medium mt-2">
                      <span>{acct.farm.crops.length} crops</span>
                      <span>{acct.advisories.length} advisories</span>
                      <span>{acct.savedItems.length} saved</span>
                      <span>{acct.completedIds.length} completed lessons</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-[11px] text-[#66756B] leading-relaxed border-t border-[#E4EAE4] pt-4">
            Safety note: AgriSage supports crop-protection awareness and organic learning. Always verify printed product labels and consult qualified local agricultural experts before applying any input.
          </p>
        </div>
      </div>
    </div>
  );
}
