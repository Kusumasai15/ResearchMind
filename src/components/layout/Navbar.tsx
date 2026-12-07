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
    <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-3 flex-1 min-w-0 max-w-xl">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="relative flex-1 min-w-0" ref={searchRef}>
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search papers, topics, or conversations…"
            aria-label="Search papers and conversations"
            className="w-full h-9 pl-9 pr-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors"
          />

          {showSearchDropdown && (
            <div className="absolute left-0 right-0 top-11 z-40 bg-white border border-slate-200 rounded-xl shadow-lg py-2 max-h-80 overflow-y-auto">
              {searchResults.docs.length === 0 && searchResults.convs.length === 0 ? (
                <p className="px-4 py-3 text-xs text-slate-500">
                  No matching documents or conversations found.
                </p>
              ) : (
                <>
                  {searchResults.docs.length > 0 && (
                    <div>
                      <p className="px-4 py-1 text-xs font-semibold text-slate-400">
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
                          className="w-full flex items-start gap-2.5 px-4 py-2 text-left hover:bg-slate-50 cursor-pointer"
                        >
                          <FileText
                            className="w-4 h-4 text-indigo-700 mt-0.5 shrink-0"
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 truncate">
                              {doc.title}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {doc.category} · {doc.pageCount} pages
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {searchResults.convs.length > 0 && (
                    <div className="mt-1 border-t border-slate-100 pt-1">
                      <p className="px-4 py-1 text-xs font-semibold text-slate-400">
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
                          className="w-full flex items-start gap-2.5 px-4 py-2 text-left hover:bg-slate-50 cursor-pointer"
                        >
                          <MessageSquare
                            className="w-4 h-4 text-violet-700 mt-0.5 shrink-0"
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 truncate">
                              {conv.title}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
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
            className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          >
            <Bell className="w-4 h-4" aria-hidden="true" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 flex items-center justify-center text-[10px] font-semibold bg-indigo-700 text-white rounded-full tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-11 z-40 w-80 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900">Notifications</span>
                <span className="text-xs text-slate-500 tabular-nums">
                  {notifications.length} total
                </span>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <p className="px-4 py-6 text-xs text-slate-500 text-center">
                    No recent activity notifications.
                  </p>
                ) : (
                  notifications.slice(0, 6).map((item) => (
                    <div key={item.id} className="px-4 py-3">
                      <p className="text-xs font-semibold text-slate-900">{item.title}</p>
                      <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                        {item.detail}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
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
            className="flex items-center gap-2 p-1 pr-2 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          >
            <img
              src="/src/assets/images/avatar_researcher_1796628600133.jpg"
              alt={user.name}
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-full object-cover border border-slate-200 bg-slate-100"
            />
            <span className="hidden md:inline text-sm font-medium text-slate-700 max-w-32 truncate">
              {user.name}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-11 z-40 w-64 bg-white border border-slate-200 rounded-xl shadow-lg py-2">
              <div className="px-4 py-2.5 border-b border-slate-100">
                <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
                <p className="text-xs text-slate-500 truncate">{user.email}</p>
                <p className="mt-1 text-[11px] text-indigo-700 font-medium">
                  {user.isDemoUser ? 'Local Demo Workspace' : user.institution}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onNavigate('settings');
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Settings className="w-4 h-4 text-slate-400" aria-hidden="true" />
                Settings
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onSignOut();
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-700 hover:bg-rose-50 cursor-pointer"
              >
                <LogOut className="w-4 h-4 text-rose-600" aria-hidden="true" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
