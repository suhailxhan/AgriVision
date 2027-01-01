import {
  Bookmark,
  BookOpen,
  Bug,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FlaskConical,
  History,
  LayoutDashboard,
  Leaf,
  LogOut,
  MapPin,
  Settings,
  Users,
  X,
} from 'lucide-react';
import type { AppView, AuthSession } from '../types.ts';

interface SidebarProps {
  session: AuthSession;
  activeView: AppView;
  isOpenMobile: boolean;
  isCollapsed: boolean;
  onCloseMobile: () => void;
  onToggleCollapse: () => void;
  onNavigate: (view: AppView) => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: { id: AppView; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'advisory-new', label: 'Pest & Crop Advisory', icon: Bug },
  { id: 'pesticide-guide', label: 'Pesticide Guide', icon: FlaskConical },
  { id: 'organic', label: 'Organic Farming', icon: Leaf },
  { id: 'knowledge', label: 'Knowledge Hub', icon: BookOpen },
  { id: 'farm', label: 'My Farm', icon: MapPin },
  { id: 'history', label: 'History', icon: History },
  { id: 'saved', label: 'Saved Library', icon: Bookmark },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  session,
  activeView,
  isOpenMobile,
  isCollapsed,
  onCloseMobile,
  onToggleCollapse,
  onNavigate,
  onOpenAuth,
  onSignOut,
}: SidebarProps) {
  const handleNav = (view: AppView) => {
    onNavigate(view);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile backdrop overlay */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-[#1D2B24]/50 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Primary sidebar navigation"
        className={`fixed top-0 left-0 bottom-0 z-50 lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:z-20 bg-white border-r border-[#E4EAE4] flex flex-col justify-between transition-all duration-300 ${
          isOpenMobile ? 'translate-x-0 w-72 shadow-2xl' : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'lg:w-20' : 'lg:w-64'}`}
      >
        <div className="p-3 space-y-2 overflow-y-auto">
          {/* Mobile header inside drawer */}
          <div className="flex items-center justify-between px-2 py-2 lg:hidden border-b border-[#E4EAE4] mb-2">
            <div className="flex items-center gap-2 min-w-0">
              <ClipboardList className="w-5 h-5 text-[#2F7D50] shrink-0" />
              <span className="font-bold text-[#174B38] truncate">Menu</span>
            </div>
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="p-1.5 rounded-lg text-[#66756B] hover:text-[#174B38] hover:bg-[#F7F7F0] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Desktop collapse toggle */}
          <div className="hidden lg:flex justify-end px-1 pb-1">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-1.5 rounded-lg text-[#66756B] hover:text-[#174B38] hover:bg-[#F7F7F0] transition cursor-pointer"
            >
              {isCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          </div>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              activeView === item.id ||
              (item.id === 'advisory-new' && activeView === 'advisory-detail');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                title={isCollapsed ? item.label : undefined}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                  active
                    ? 'bg-[#174B38] text-white shadow-sm'
                    : 'text-[#1D2B24] hover:bg-[#A7D7A8]/20 hover:text-[#174B38]'
                } ${isCollapsed ? 'lg:justify-center' : ''}`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className={isCollapsed ? 'lg:hidden truncate' : 'truncate'}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Account footer inside sidebar */}
        <div className="p-3 border-t border-[#E4EAE4] space-y-2 bg-[#F7F7F0]/60">
          {!isCollapsed && (
            <div className="px-2 py-1">
              <p className="text-xs font-semibold text-[#174B38] truncate">
                {session.displayName}
              </p>
              <p className="text-[11px] text-[#66756B] truncate">
                {session.mode === 'demo' ? `${session.roleLabel} (Demo)` : session.email}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onOpenAuth();
            }}
            title="Switch Account"
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#174B38] bg-white border border-[#E4EAE4] hover:border-[#2F7D50] transition cursor-pointer ${
              isCollapsed ? 'lg:justify-center' : ''
            }`}
          >
            <Users className="w-4 h-4 text-[#2F7D50] shrink-0" />
            <span className={isCollapsed ? 'lg:hidden' : ''}>Switch Account</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onSignOut();
            }}
            title="Sign Out"
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#B94343] hover:bg-[#B94343]/10 transition cursor-pointer ${
              isCollapsed ? 'lg:justify-center' : ''
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span className={isCollapsed ? 'lg:hidden' : ''}>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
