import {
  BookOpen,
  Compass,
  FileText,
  FolderOpen,
  GitCompare,
  History,
  LayoutDashboard,
  MessageSquare,
  Settings,
  X,
} from 'lucide-react';
import type { ScreenRoute } from '../../types/research';

export interface SidebarItem {
  id: ScreenRoute;
  label: string;
  icon: typeof LayoutDashboard;
}

export const SIDEBAR_NAV_ITEMS: SidebarItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'documents', label: 'My Documents', icon: FolderOpen },
  { id: 'chat', label: 'AI Research Chat', icon: MessageSquare },
  { id: 'summarizer', label: 'Paper Summarizer', icon: FileText },
  { id: 'compare', label: 'Paper Comparison', icon: GitCompare },
  { id: 'gaps', label: 'Research Gap Analysis', icon: Compass },
  { id: 'history', label: 'Chat History', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  activeRoute: ScreenRoute;
  onNavigate: (route: ScreenRoute) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeRoute,
  onNavigate,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleSelect = (route: ScreenRoute) => {
    onNavigate(route);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#0F172A] border-r border-[#E2E8F0] dark:border-[#263244] w-64 shrink-0">
      <div className="flex items-center justify-between h-16 px-5 border-b border-[#E2E8F0] dark:border-[#263244]">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] dark:focus-visible:ring-[#818CF8] rounded-md"
        >
          <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#6366F1] text-white">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="font-display text-base font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] whitespace-nowrap">
            ResearchMind
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] rounded-md hover:bg-slate-100 dark:hover:bg-[#1E293B] cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <nav
        className="flex-1 px-3 py-4 space-y-1 overflow-y-auto"
        aria-label="Primary Workspace Navigation"
      >
        {SIDEBAR_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium border transition-all duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] dark:focus-visible:ring-[#818CF8] ${
                isActive
                  ? 'bg-indigo-50/90 dark:bg-[#1E293B] border-[#C7D2FE]/70 dark:border-[#3B4C66] text-[#4F46E5] dark:text-[#818CF8] shadow-xs'
                  : 'border-transparent text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-slate-50 dark:hover:bg-[#1E293B]/65 hover:border-[#E2E8F0] dark:hover:border-[#263244] hover:translate-x-[2px]'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 transition-colors duration-200 ${
                  isActive
                    ? 'text-[#6366F1] dark:text-[#818CF8]'
                    : 'text-[#64748B] dark:text-[#94A3B8]'
                }`}
                aria-hidden="true"
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#E2E8F0] dark:border-[#263244]">
        <button
          type="button"
          onClick={() => handleSelect('landing')}
          className="w-full text-left text-xs font-medium text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] py-2 px-2.5 rounded-lg border border-transparent hover:border-[#E2E8F0] dark:hover:border-[#263244] hover:bg-slate-50 dark:hover:bg-[#1E293B] transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] dark:focus-visible:ring-[#818CF8]"
        >
          View Product Overview
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:flex shrink-0">{navContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 flex h-full">{navContent}</aside>
        </div>
      )}
    </>
  );
}
