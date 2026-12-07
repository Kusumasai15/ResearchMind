import React, { useState } from 'react';
import type {
  Conversation,
  ResearchDocument,
  ScreenRoute,
  UserProfile,
  WorkspaceNotification,
} from '../types/research';
import { Sidebar } from '../components/layout/Sidebar';
import { Navbar } from '../components/layout/Navbar';

interface WorkspaceLayoutProps {
  activeRoute: ScreenRoute;
  user: UserProfile;
  documents: ResearchDocument[];
  conversations: Conversation[];
  notifications: WorkspaceNotification[];
  onNavigate: (route: ScreenRoute) => void;
  onOpenDocumentInChat: (documentId: string) => void;
  onOpenConversation: (conversationId: string) => void;
  onMarkNotificationsRead: () => void;
  onNewResearch: () => void;
  onSignOut: () => void;
  children: React.ReactNode;
}

export function WorkspaceLayout({
  activeRoute,
  user,
  documents,
  conversations,
  notifications,
  onNavigate,
  onOpenDocumentInChat,
  onOpenConversation,
  onMarkNotificationsRead,
  onNewResearch,
  onSignOut,
  children,
}: WorkspaceLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC]">
      <Sidebar
        activeRoute={activeRoute}
        onNavigate={onNavigate}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          user={user}
          documents={documents}
          conversations={conversations}
          notifications={notifications}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={onNavigate}
          onOpenDocumentInChat={onOpenDocumentInChat}
          onOpenConversation={onOpenConversation}
          onMarkNotificationsRead={onMarkNotificationsRead}
          onNewResearch={onNewResearch}
          onSignOut={onSignOut}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
