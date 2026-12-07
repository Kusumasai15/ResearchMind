import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  FileText,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  Search,
  Settings,
} from 'lucide-react';
import type {
  Conversation,
  ResearchDocument,
  ScreenRoute,
  UserProfile,
  WorkspaceNotification,
} from '../../types/research';
import { Button } from '../ui/Button';
import { ThemeToggle } from '../ui/ThemeToggle';
import { formatShortDate } from '../../utils/validation';

interface NavbarProps {
  user: UserProfile;
  documents: ResearchDocument[];
  conversations: Conversation[];
  notifications: WorkspaceNotification[];
  onOpenMobileMenu: () => void;
  onNavigate: (route: ScreenRoute) => void;
  onOpenDocumentInChat: (documentId: string) => void;
  onOpenConversation: (conversationId: string) => void;
  onMarkNotificationsRead: () => void;
  onNewResearch: () => void;
  onSignOut: () => void;
}

export function Navbar({
  user,
  documents,
  conversations,
  notifications,
  onOpenMobileMenu,
  onNavigate,
  onOpenDocumentInChat,
  onOpenConversation,
  onMarkNotificationsRead,
  onNewResearch,
  onSignOut,
}: NavbarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { docs: [], convs: [] };
    return {
      docs: documents
        .filter(
          (d) =>
            d.title.toLowerCase().includes(q) ||
            d.fileName.toLowerCase().includes(q) ||
            d.category.toLowerCase().includes(q)
        )
        .slice(0, 4),
      convs: conversations
        .filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            c.documentTitle.toLowerCase().includes(q)
        )
        .slice(0, 3),
    };
  }, [searchQuery, documents, conversations]);

  const showSearchDropdown = searchFocused && searchQuery.trim().length > 0;

  return (
    <header className="h-16 bg-white dark:bg-[#0F172A] border-b border-[#E2E8F0] dark:border-[#263244] px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-3 flex-1 min-w-0 max-w-xl">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-slate-100 dark:hover:bg-[#1E293B] rounded-lg cursor-pointer"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="relative flex-1 min-w-0" ref={searchRef}>
          <Search
            className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search papers, topics, or conversations…"
            aria-label="Search papers and conversations"
            className="w-full h-9 pl-9 pr-3 text-sm bg-[#F8FAFC] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#263244] rounded-lg text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] dark:placeholder:text-[#94A3B8] focus:outline-none focus:bg-white dark:focus:bg-[#111827] focus:border-[#6366F1] dark:focus:border-[#818CF8] transition-colors"
          />

          {showSearchDropdown && (
            <div className="absolute left-0 right-0 top-11 z-40 bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#263244] rounded-xl shadow-lg py-2 max-h-80 overflow-y-auto">
              {searchResults.docs.length === 0 && searchResults.convs.length === 0 ? (
                <p className="px-4 py-3 text-xs text-[#64748B] dark:text-[#94A3B8]">
                  No matching documents or conversations found.
                </p>
              ) : (
                <>
                  {searchResults.docs.length > 0 && (
                    <div>
                      <p className="px-4 py-1 text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                        Research Papers
                      </p>
                      {searchResults.docs.map((doc) => (
                        <button
                          key={doc.id}
                          type="button"
                          onClick={() => {
                            onOpenDocumentInChat(doc.id);
                            setSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="w-full flex items-start gap-2.5 px-4 py-2 text-left hover:bg-slate-50 dark:hover:bg-[#1E293B] cursor-pointer"
                        >
                          <FileText
                            className="w-4 h-4 text-[#6366F1] dark:text-[#818CF8] mt-0.5 shrink-0"
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC] truncate">
                              {doc.title}
                            </p>
                            <p className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate">
                              {doc.category} · {doc.pageCount} pages
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {searchResults.convs.length > 0 && (
                    <div className="mt-1 border-t border-[#E2E8F0] dark:border-[#263244] pt-1">
                      <p className="px-4 py-1 text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                        Conversations
                      </p>
                      {searchResults.convs.map((conv) => (
                        <button
                          key={conv.id}
                          type="button"
                          onClick={() => {
                            onOpenConversation(conv.id);
                            setSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="w-full flex items-start gap-2.5 px-4 py-2 text-left hover:bg-slate-50 dark:hover:bg-[#1E293B] cursor-pointer"
                        >
                          <MessageSquare
                            className="w-4 h-4 text-[#6366F1] dark:text-[#818CF8] mt-0.5 shrink-0"
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC] truncate">
                              {conv.title}
                            </p>
                            <p className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate">
                              {conv.documentTitle}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <ThemeToggle />

        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              const next = !notifOpen;
              setNotifOpen(next);
              if (next && unreadCount > 0) {
                onMarkNotificationsRead();
              }
            }}
            aria-label={`Notifications (${unreadCount} unread)`}
            className="rm-interactive-btn relative p-2 text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-slate-100 dark:hover:bg-[#1E293B] border border-transparent hover:border-[#E2E8F0] dark:hover:border-[#263244] rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] dark:focus-visible:ring-[#818CF8]"
          >
            <Bell className="w-4 h-4" aria-hidden="true" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 flex items-center justify-center text-[10px] font-semibold bg-[#6366F1] text-white rounded-full tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-11 z-40 w-80 bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#263244] rounded-xl shadow-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E2E8F0] dark:border-[#263244] flex items-center justify-between">
                <span className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Notifications
                </span>
                <span className="text-xs text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                  {notifications.length} total
                </span>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-[#E2E8F0] dark:divide-[#263244]">
                {notifications.length === 0 ? (
                  <p className="px-4 py-6 text-xs text-[#64748B] dark:text-[#94A3B8] text-center">
                    No recent activity notifications.
                  </p>
                ) : (
                  notifications.slice(0, 6).map((item) => (
                    <div key={item.id} className="px-4 py-3">
                      <p className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
                        {item.detail}
                      </p>
                      <p className="mt-1 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                        {formatShortDate(item.createdAt)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <Button
          variant="primary"
          size="sm"
          icon={<Plus className="w-4 h-4" aria-hidden="true" />}
          onClick={onNewResearch}
        >
          <span className="hidden sm:inline">New Research</span>
          <span className="sm:hidden">New</span>
        </Button>

        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((v) => !v)}
            aria-label="Open user profile menu"
            className="rm-interactive-btn flex items-center gap-2 p-1 pr-2 rounded-lg border border-transparent hover:border-[#E2E8F0] dark:hover:border-[#263244] hover:bg-slate-100 dark:hover:bg-[#1E293B] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] dark:focus-visible:ring-[#818CF8]"
          >
            <img
              src="/src/assets/images/avatar_researcher_1796628600133.jpg"
              alt={user.name}
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-full object-cover border border-[#E2E8F0] dark:border-[#263244] bg-slate-100 dark:bg-[#1E293B]"
            />
            <span className="hidden md:inline text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC] max-w-32 truncate">
              {user.name}
            </span>
            <ChevronDown
              className="w-3.5 h-3.5 text-[#64748B] dark:text-[#94A3B8]"
              aria-hidden="true"
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-11 z-40 w-64 bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#263244] rounded-xl shadow-lg py-2">
              <div className="px-4 py-2.5 border-b border-[#E2E8F0] dark:border-[#263244]">
                <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                  {user.name}
                </p>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate">
                  {user.email}
                </p>
                <p className="mt-1 text-[11px] text-[#6366F1] dark:text-[#818CF8] font-medium">
                  {user.isDemoUser ? 'Local Demo Workspace' : user.institution}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onNavigate('settings');
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] hover:bg-slate-50 dark:hover:bg-[#1E293B] transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:bg-slate-50 dark:focus-visible:bg-[#1E293B]"
              >
                <Settings
                  className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8]"
                  aria-hidden="true"
                />
                Settings
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onSignOut();
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:bg-rose-50 dark:focus-visible:bg-rose-950/40"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
