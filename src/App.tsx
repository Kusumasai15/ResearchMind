import { useCallback, useEffect, useState } from 'react';
import type {
  Conversation,
  PaperComparisonResult,
  ResearchDocument,
  ResearchGapResult,
  ScreenRoute,
  StructuredSummary,
  UserPreferences,
  UserProfile,
  WorkspaceNotification,
} from './types/research';
import {
  browserStorage,
  DEFAULT_DEMO_USER,
  loadPreferences,
  loadUserSession,
  resetSampleLibraryFlag,
  savePreferences,
  saveUserSession,
} from './services/storage';
import { extractPdfPages } from './services/pdfParser';
import { computeContentHash } from './utils/chunking';
import { popRouteHistory, pushRouteHistory } from './utils/navigation';
import { ThemeProvider } from './context/ThemeContext';
import { WorkspaceLayout } from './layouts/WorkspaceLayout';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { ResearchChatPage } from './pages/ResearchChatPage';
import { SummarizerPage } from './pages/SummarizerPage';
import { ComparePage } from './pages/ComparePage';
import { GapAnalysisPage } from './pages/GapAnalysisPage';
import { HistoryPage } from './pages/HistoryPage';
import { SettingsPage } from './pages/SettingsPage';

function ResearchMindApp() {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      saveUserSession(DEFAULT_DEMO_USER);
      return DEFAULT_DEMO_USER;
    }
    return loadUserSession();
  });

  const [route, setRoute] = useState<ScreenRoute>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return 'dashboard';
    }
    return loadUserSession() ? 'dashboard' : 'landing';
  });

  const [preferences, setPreferences] = useState<UserPreferences>(() => loadPreferences());
  const [documents, setDocuments] = useState<ResearchDocument[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [summaries, setSummaries] = useState<StructuredSummary[]>([]);
  const [comparisons, setComparisons] = useState<PaperComparisonResult[]>([]);
  const [gapAnalyses, setGapAnalyses] = useState<ResearchGapResult[]>([]);
  const [notifications, setNotifications] = useState<WorkspaceNotification[]>([]);
  const [storageBytes, setStorageBytes] = useState(0);

  const [activeDocumentId, setActiveDocumentId] = useState<string | null>(null);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [pendingRoute, setPendingRoute] = useState<ScreenRoute | null>(null);
  const [routeHistory, setRouteHistory] = useState<ScreenRoute[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const navigateTo = useCallback(
    (nextRoute: ScreenRoute) => {
      if (nextRoute === route) return;
      setRouteHistory((hist) => pushRouteHistory(hist, route, nextRoute));
      setRoute(nextRoute);
    },
    [route]
  );

  const handleGoBack = useCallback(() => {
    const { target, nextHistory } = popRouteHistory(routeHistory, 'dashboard', false);
    setRouteHistory(nextHistory);
    setRoute(target);
  }, [routeHistory]);

  const refreshWorkspace = useCallback(async () => {
    await browserStorage.initWorkspace();
    const [docs, convs, sums, cmps, gaps, notifs, usage] = await Promise.all([
      browserStorage.getDocuments(),
      browserStorage.getConversations(),
      browserStorage.getAllSummaries(),
      browserStorage.getComparisons(),
      browserStorage.getGapAnalyses(),
      browserStorage.getNotifications(),
      browserStorage.getStorageEstimateBytes(),
    ]);
    setDocuments(docs);
    setConversations(convs);
    setSummaries(sums);
    setComparisons(cmps);
    setGapAnalyses(gaps);
    setNotifications(notifs);
    setStorageBytes(usage);
    setActiveDocumentId((prev) => prev ?? docs[0]?.id ?? null);
    setHydrated(true);
  }, []);

  useEffect(() => {
    void refreshWorkspace();
  }, [refreshWorkspace]);

  const handleAuthSuccess = (loggedInUser: UserProfile) => {
    saveUserSession(loggedInUser);
    setUser(loggedInUser);
    const nextRoute = pendingRoute ?? 'dashboard';
    setPendingRoute(null);
    setRouteHistory([]);
    setRoute(nextRoute);
  };

  const handleSignOut = () => {
    saveUserSession(null);
    setUser(null);
    setPendingRoute(null);
    setRouteHistory([]);
    setRoute('landing');
  };

  const enterWorkspaceOrAuth = (targetRoute: ScreenRoute) => {
    if (user) {
      navigateTo(targetRoute);
    } else {
      setPendingRoute(targetRoute);
      setRoute('auth');
    }
  };

  const handleUploadFile = async (
    file: File,
    category: string
  ): Promise<ResearchDocument> => {
    const id = `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const now = new Date().toISOString();

    const uploadingDoc: ResearchDocument = {
      id,
      title: file.name.replace(/\.pdf$/i, ''),
      fileName: file.name,
      fileSizeBytes: file.size,
      uploadedAt: now,
      pageCount: 0,
      status: 'uploading',
      contentHash: '',
      category,
      pages: [],
      hasPdfBlob: true,
    };
    setDocuments((prev) => [uploadingDoc, ...prev]);

    const processingDoc: ResearchDocument = { ...uploadingDoc, status: 'processing' };
    setDocuments((prev) => prev.map((d) => (d.id === id ? processingDoc : d)));

    try {
      const parsed = await extractPdfPages(file);
      const completedDoc: ResearchDocument = {
        ...processingDoc,
        title: parsed.title,
        authors: parsed.authors,
        pageCount: parsed.pageCount,
        pages: parsed.pages,
        status: 'completed',
        contentHash: computeContentHash(parsed.title, parsed.pages),
        hasPdfBlob: true,
      };
      await browserStorage.saveDocument(completedDoc, file);
      await browserStorage.addNotification({
        id: `notif-${Date.now()}`,
        title: 'PDF extracted and ready',
        detail: `"${completedDoc.title}" (${completedDoc.pageCount} pages) was indexed for citation Q&A.`,
        createdAt: new Date().toISOString(),
        read: false,
      });
      await refreshWorkspace();
      return completedDoc;
    } catch (err) {
      const failedDoc: ResearchDocument = {
        ...processingDoc,
        status: 'failed',
        errorMessage:
          err instanceof Error ? err.message : 'PDF parsing failed for this file.',
      };
      await browserStorage.saveDocument(failedDoc);
      await refreshWorkspace();
      throw err;
    }
  };

  const handleDeleteDocument = async (id: string) => {
    await browserStorage.deleteDocument(id);
    if (activeDocumentId === id) {
      setActiveDocumentId(null);
    }
    await refreshWorkspace();
  };

  const handleDownloadPdf = async (doc: ResearchDocument) => {
    const blob = await browserStorage.getPdfBlob(doc.id);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = doc.fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleSaveConversation = async (conv: Conversation) => {
    await browserStorage.saveConversation(conv);
    setConversations((prev) => {
      const rest = prev.filter((c) => c.id !== conv.id);
      return [conv, ...rest].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
    });
  };

  const handleDeleteConversation = async (id: string) => {
    await browserStorage.deleteConversation(id);
    if (activeConversationId === id) {
      setActiveConversationId(null);
    }
    await refreshWorkspace();
  };

  const handleSaveSummary = async (summary: StructuredSummary) => {
    await browserStorage.saveSummary(summary);
    await refreshWorkspace();
  };

  const handleSaveComparison = async (result: PaperComparisonResult) => {
    await browserStorage.saveComparison(result);
    await refreshWorkspace();
  };

  const handleSaveGapAnalysis = async (result: ResearchGapResult) => {
    await browserStorage.saveGapAnalysis(result);
    await refreshWorkspace();
  };

  const handleClearAllData = async () => {
    await browserStorage.clearAllResearchData();
    setActiveDocumentId(null);
    setActiveConversationId(null);
    await refreshWorkspace();
  };

  const handleRestoreSamples = async () => {
    resetSampleLibraryFlag();
    await refreshWorkspace();
  };

  if (route === 'landing') {
    return (
      <LandingPage
        onGetStarted={() => enterWorkspaceOrAuth('dashboard')}
        onUploadPaper={() => enterWorkspaceOrAuth('documents')}
        onSignIn={() => setRoute(user ? 'dashboard' : 'auth')}
        onSelectFeature={(target) => enterWorkspaceOrAuth(target)}
      />
    );
  }

  if (route === 'auth' || !user) {
    return (
      <AuthPage
        onSuccess={handleAuthSuccess}
        onBackToLanding={() => setRoute('landing')}
      />
    );
  }

  return (
    <WorkspaceLayout
      activeRoute={route}
      user={user}
      documents={documents}
      conversations={conversations}
      notifications={notifications}
      onNavigate={navigateTo}
      onOpenDocumentInChat={(docId) => {
        setActiveDocumentId(docId);
        const existingConv = conversations.find((c) => c.documentId === docId);
        setActiveConversationId(existingConv ? existingConv.id : null);
        navigateTo('chat');
      }}
      onOpenConversation={(convId) => {
        const target = conversations.find((c) => c.id === convId);
        if (target) {
          setActiveDocumentId(target.documentId);
          setActiveConversationId(target.id);
          navigateTo('chat');
        }
      }}
      onMarkNotificationsRead={async () => {
        await browserStorage.markAllNotificationsRead();
        const nextNotifs = await browserStorage.getNotifications();
        setNotifications(nextNotifs);
      }}
      onNewResearch={() => navigateTo('documents')}
      onSignOut={handleSignOut}
    >
      {!hydrated ? (
        <div className="py-12 text-center text-sm text-[#64748B] dark:text-[#94A3B8]">
          Loading workspace…
        </div>
      ) : route === 'dashboard' ? (
        <DashboardPage
          user={user}
          documents={documents}
          conversations={conversations}
          summaries={summaries}
          gapAnalyses={gapAnalyses}
          onNavigate={navigateTo}
          onOpenDocumentInChat={(docId) => {
            setActiveDocumentId(docId);
            setActiveConversationId(null);
            navigateTo('chat');
          }}
          onOpenDocumentInSummarizer={(docId) => {
            setActiveDocumentId(docId);
            navigateTo('summarizer');
          }}
          onOpenConversation={(convId) => {
            const target = conversations.find((c) => c.id === convId);
            if (target) {
              setActiveDocumentId(target.documentId);
              setActiveConversationId(target.id);
              navigateTo('chat');
            }
          }}
        />
      ) : route === 'documents' ? (
        <DocumentsPage
          documents={documents}
          onUploadFile={async (file, category) => {
            await handleUploadFile(file, category);
          }}
          onDeleteDocument={handleDeleteDocument}
          onOpenInChat={(docId) => {
            setActiveDocumentId(docId);
            setActiveConversationId(null);
            navigateTo('chat');
          }}
          onOpenInSummarizer={(docId) => {
            setActiveDocumentId(docId);
            navigateTo('summarizer');
          }}
          onDownloadPdf={handleDownloadPdf}
        />
      ) : route === 'chat' ? (
        <ResearchChatPage
          documents={documents}
          conversations={conversations}
          activeDocumentId={activeDocumentId}
          activeConversationId={activeConversationId}
          preferences={preferences}
          onSelectDocument={setActiveDocumentId}
          onSelectConversation={setActiveConversationId}
          onSaveConversation={handleSaveConversation}
          onUploadFile={handleUploadFile}
        />
      ) : route === 'summarizer' ? (
        <SummarizerPage
          documents={documents}
          summaries={summaries}
          activeDocumentId={activeDocumentId}
          onSelectDocument={setActiveDocumentId}
          onSaveSummary={handleSaveSummary}
        />
      ) : route === 'compare' ? (
        <ComparePage
          documents={documents}
          summaries={summaries}
          comparisons={comparisons}
          onSaveComparison={handleSaveComparison}
        />
      ) : route === 'gaps' ? (
        <GapAnalysisPage
          documents={documents}
          summaries={summaries}
          gapAnalyses={gapAnalyses}
          onSaveGapAnalysis={handleSaveGapAnalysis}
          onOpenPaperInChat={(docId) => {
            setActiveDocumentId(docId);
            setActiveConversationId(null);
            navigateTo('chat');
          }}
        />
      ) : route === 'history' ? (
        <HistoryPage
          conversations={conversations}
          onOpenConversation={(convId) => {
            const target = conversations.find((c) => c.id === convId);
            if (target) {
              setActiveDocumentId(target.documentId);
              setActiveConversationId(target.id);
              navigateTo('chat');
            }
          }}
          onDeleteConversation={handleDeleteConversation}
          onStartNewChat={() => {
            setActiveConversationId(null);
            navigateTo('chat');
          }}
          onBack={handleGoBack}
        />
      ) : (
        <SettingsPage
          user={user}
          preferences={preferences}
          storageBytes={storageBytes}
          onUpdateProfile={(next) => {
            saveUserSession(next);
            setUser(next);
          }}
          onUpdatePreferences={(next) => {
            savePreferences(next);
            setPreferences(next);
          }}
          onClearAllData={handleClearAllData}
          onRestoreSamples={handleRestoreSamples}
          onSignOut={handleSignOut}
        />
      )}
    </WorkspaceLayout>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ResearchMindApp />
    </ThemeProvider>
  );
}
