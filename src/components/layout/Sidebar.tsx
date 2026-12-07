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
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-64 shrink-0">
      <div className="flex items-center justify-between h-16 px-5 border-b border-slate-200">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded-md"
        >
          <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-700 text-white">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
            ResearchMind
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100 cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Primary Workspace Navigation">
        {SIDEBAR_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                isActive
                  ? 'bg-indigo-50 text-indigo-800'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${isActive ? 'text-indigo-700' : 'text-slate-400'}`}
                aria-hidden="true"
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200">
        <button
          type="button"
          onClick={() => handleSelect('landing')}
          className="w-full text-left text-xs font-medium text-slate-500 hover:text-slate-900 py-1.5 px-2 rounded-md hover:bg-slate-50 transition-colors cursor-pointer"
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
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 flex h-full">{navContent}</aside>
        </div>
      )}
    </>
  );
}
