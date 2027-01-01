import { Menu, Plus, Sprout, Users } from 'lucide-react';
import type { AppView, AuthSession } from '../types.ts';

interface HeaderProps {
  session: AuthSession | null;
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenAuth: () => void;
  onOpenMobileMenu: () => void;
}

const VIEW_TITLES: Record<AppView, string> = {
  landing: 'Welcome',
  dashboard: 'Dashboard',
  'advisory-new': 'New Pest & Crop Advisory',
  'advisory-detail': 'Advisory Detail',
  'pesticide-guide': 'Pesticide Safety Guide',
  organic: 'Organic Farming Hub',
  knowledge: 'Knowledge Hub',
  farm: 'My Farm Profile',
  history: 'Advisory History',
  saved: 'Saved Library',
  settings: 'Settings & Feedback',
  privacy: 'Privacy Policy',
  terms: 'Terms of Service',
  about: 'About AgriSage',
  contact: 'Contact & Support',
};

export function Header({
  session,
  activeView,
  onNavigate,
  onOpenAuth,
  onOpenMobileMenu,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#F7F7F0]/90 backdrop-blur-md border-b border-[#E4EAE4]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {session && (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-xl border border-[#E4EAE4] bg-white text-[#174B38] hover:bg-[#A7D7A8]/20 transition cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate(session ? 'dashboard' : 'landing')}
            className="flex items-center gap-2.5 text-left cursor-pointer shrink-0"
          >
            <span className="w-9 h-9 rounded-xl bg-[#174B38] text-[#D7E8A2] flex items-center justify-center shadow-sm">
              <Sprout className="w-5 h-5" />
            </span>
            <span className="font-bold text-lg tracking-tight text-[#174B38]">AgriSage</span>
          </button>

          {session && (
            <span className="hidden md:inline-block text-sm text-[#66756B] border-l border-[#E4EAE4] pl-3 truncate">
              {VIEW_TITLES[activeView]}
            </span>
          )}
        </div>

        <nav className="flex items-center gap-2 sm:gap-3">
          {!session && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('organic')}
                className="hidden sm:inline-flex px-3 py-2 text-sm font-medium text-[#1D2B24] hover:text-[#2F7D50] transition cursor-pointer"
              >
                Organic Guide
              </button>
              <button
                type="button"
                onClick={() => onNavigate('pesticide-guide')}
                className="hidden sm:inline-flex px-3 py-2 text-sm font-medium text-[#1D2B24] hover:text-[#2F7D50] transition cursor-pointer"
              >
                Pesticide Safety
              </button>
              <button
                type="button"
                onClick={onOpenAuth}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#174B38] hover:bg-[#2F7D50] text-white text-sm font-semibold shadow-sm transition cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span>Sign In</span>
              </button>
            </>
          )}

          {session && (
            <>
              <button
                type="button"
                onClick={onOpenAuth}
                className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-[#E4EAE4] bg-white hover:border-[#2F7D50] text-xs font-semibold text-[#174B38] transition cursor-pointer"
              >
                <Users className="w-4 h-4 text-[#2F7D50]" />
                <span>
                  {session.mode === 'demo' ? `Demo: ${session.roleLabel}` : session.displayName}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('advisory-new')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2F7D50] hover:bg-[#174B38] text-white text-sm font-semibold shadow-sm transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">New Advisory</span>
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
