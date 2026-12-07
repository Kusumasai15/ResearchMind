import type {
  Conversation,
  PaperComparisonResult,
  ResearchDocument,
  ResearchGapResult,
  StructuredSummary,
  UserPreferences,
  UserProfile,
  WorkspaceNotification,
} from '../types/research';
import { SAMPLE_RESEARCH_DOCUMENTS } from '../data/samplePapers';

const DB_NAME = 'researchmind_db';
const DB_VERSION = 1;

const STORES = {
  documents: 'documents',
  pdfFiles: 'pdfFiles',
  conversations: 'conversations',
  summaries: 'summaries',
  comparisons: 'comparisons',
  gaps: 'gaps',
  notifications: 'notifications',
} as const;

const LS_KEYS = {
  sessionUser: 'researchmind_session_user',
  demoAccounts: 'researchmind_demo_accounts',
  preferences: 'researchmind_preferences',
  seeded: 'researchmind_seeded_v1',
};

export interface DemoAccountRecord {
  id: string;
  name: string;
  email: string;
  password: string;
  institution: string;
  role: string;
}

export interface ResearchStorageAdapter {
  initWorkspace(): Promise<void>;
  getDocuments(): Promise<ResearchDocument[]>;
  saveDocument(doc: ResearchDocument, pdfBlob?: Blob): Promise<void>;
  deleteDocument(id: string): Promise<void>;
  getPdfBlob(id: string): Promise<Blob | null>;
  getConversations(): Promise<Conversation[]>;
  saveConversation(conv: Conversation): Promise<void>;
  deleteConversation(id: string): Promise<void>;
  getSummary(documentId: string): Promise<StructuredSummary | null>;
  getAllSummaries(): Promise<StructuredSummary[]>;
  saveSummary(summary: StructuredSummary): Promise<void>;
  getComparisons(): Promise<PaperComparisonResult[]>;
  saveComparison(result: PaperComparisonResult): Promise<void>;
  getGapAnalyses(): Promise<ResearchGapResult[]>;
  saveGapAnalysis(result: ResearchGapResult): Promise<void>;
  getNotifications(): Promise<WorkspaceNotification[]>;
  addNotification(notif: WorkspaceNotification): Promise<void>;
  markAllNotificationsRead(): Promise<void>;
  clearAllResearchData(): Promise<void>;
  getStorageEstimateBytes(): Promise<number>;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORES.documents)) {
        db.createObjectStore(STORES.documents, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.pdfFiles)) {
        db.createObjectStore(STORES.pdfFiles, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.conversations)) {
        db.createObjectStore(STORES.conversations, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.summaries)) {
        db.createObjectStore(STORES.summaries, { keyPath: 'documentId' });
      }
      if (!db.objectStoreNames.contains(STORES.comparisons)) {
        db.createObjectStore(STORES.comparisons, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.gaps)) {
        db.createObjectStore(STORES.gaps, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.notifications)) {
        db.createObjectStore(STORES.notifications, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function idbGetAll<T>(storeName: string): Promise<T[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result ?? []) as T[]);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet<T>(storeName: string, key: string): Promise<T | null> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.get(key);
    req.onsuccess = () => resolve((req.result as T) ?? null);
    req.onerror = () => reject(req.error);
  });
}

async function idbPut<T>(storeName: string, value: T): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(value);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbDelete(storeName: string, key: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbClearAll(): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const storeNames = Object.values(STORES);
    const tx = db.transaction(storeNames, 'readwrite');
    for (const name of storeNames) {
      tx.objectStore(name).clear();
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export const browserStorage: ResearchStorageAdapter = {
  async initWorkspace() {
    const alreadySeeded = localStorage.getItem(LS_KEYS.seeded);
    const existingDocs = await idbGetAll<ResearchDocument>(STORES.documents);
    if (!alreadySeeded && existingDocs.length === 0) {
      for (const sample of SAMPLE_RESEARCH_DOCUMENTS) {
        await idbPut(STORES.documents, sample);
      }
      await idbPut(STORES.notifications, {
        id: 'notif-welcome',
        title: 'Sample research library ready',
        detail:
          '3 academic papers are loaded for immediate testing. Upload your own PDF anytime in My Documents.',
        createdAt: new Date().toISOString(),
        read: false,
      } satisfies WorkspaceNotification);
      localStorage.setItem(LS_KEYS.seeded, 'true');
    }
  },

  async getDocuments() {
    const docs = await idbGetAll<ResearchDocument>(STORES.documents);
    return docs.sort(
      (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    );
  },

  async saveDocument(doc, pdfBlob) {
    await idbPut(STORES.documents, doc);
    if (pdfBlob) {
      await idbPut(STORES.pdfFiles, { id: doc.id, blob: pdfBlob });
    }
  },

  async deleteDocument(id) {
    await idbDelete(STORES.documents, id);
    await idbDelete(STORES.pdfFiles, id);
    await idbDelete(STORES.summaries, id);
  },

  async getPdfBlob(id) {
    const record = await idbGet<{ id: string; blob: Blob }>(STORES.pdfFiles, id);
    return record?.blob ?? null;
  },

  async getConversations() {
    const convs = await idbGetAll<Conversation>(STORES.conversations);
    return convs.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  },

  async saveConversation(conv) {
    await idbPut(STORES.conversations, conv);
  },

  async deleteConversation(id) {
    await idbDelete(STORES.conversations, id);
  },

  async getSummary(documentId) {
    return idbGet<StructuredSummary>(STORES.summaries, documentId);
  },

  async getAllSummaries() {
    return idbGetAll<StructuredSummary>(STORES.summaries);
  },

  async saveSummary(summary) {
    await idbPut(STORES.summaries, summary);
  },

  async getComparisons() {
    const list = await idbGetAll<PaperComparisonResult>(STORES.comparisons);
    return list.sort(
      (a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime()
    );
  },

  async saveComparison(result) {
    await idbPut(STORES.comparisons, result);
  },

  async getGapAnalyses() {
    const list = await idbGetAll<ResearchGapResult>(STORES.gaps);
    return list.sort(
      (a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime()
    );
  },

  async saveGapAnalysis(result) {
    await idbPut(STORES.gaps, result);
  },

  async getNotifications() {
    const list = await idbGetAll<WorkspaceNotification>(STORES.notifications);
    return list.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  async addNotification(notif) {
    await idbPut(STORES.notifications, notif);
  },

  async markAllNotificationsRead() {
    const list = await idbGetAll<WorkspaceNotification>(STORES.notifications);
    for (const item of list) {
      if (!item.read) {
        await idbPut(STORES.notifications, { ...item, read: true });
      }
    }
  },

  async clearAllResearchData() {
    await idbClearAll();
    localStorage.setItem(LS_KEYS.seeded, 'cleared');
  },

  async getStorageEstimateBytes() {
    if (navigator.storage && typeof navigator.storage.estimate === 'function') {
      const est = await navigator.storage.estimate();
      return est.usage ?? 0;
    }
    return 0;
  },
};

export const DEFAULT_DEMO_USER: UserProfile = {
  id: 'demo-researcher-1',
  name: 'Dr. Elena Rostova',
  email: 'elena.rostova@researchmind.demo',
  institution: 'Institute for Computational Inquiry',
  role: 'Principal Investigator',
  isDemoUser: true,
};

export const DEFAULT_PREFERENCES: UserPreferences = {
  responseLength: 'concise',
  citationStyle: 'APA',
  autoSuggestQuestions: true,
};

export function loadUserSession(): UserProfile | null {
  try {
    const raw = localStorage.getItem(LS_KEYS.sessionUser);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

export function saveUserSession(user: UserProfile | null): void {
  if (!user) {
    localStorage.removeItem(LS_KEYS.sessionUser);
    return;
  }
  localStorage.setItem(LS_KEYS.sessionUser, JSON.stringify(user));
}

export function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(LS_KEYS.preferences);
    return raw ? { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) } : DEFAULT_PREFERENCES;
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  localStorage.setItem(LS_KEYS.preferences, JSON.stringify(prefs));
}

export function getDemoAccounts(): DemoAccountRecord[] {
  try {
    const raw = localStorage.getItem(LS_KEYS.demoAccounts);
    const parsed = raw ? (JSON.parse(raw) as DemoAccountRecord[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function registerDemoAccount(account: Omit<DemoAccountRecord, 'id'>): DemoAccountRecord {
  const existing = getDemoAccounts();
  const created: DemoAccountRecord = {
    ...account,
    id: `local-${Date.now()}`,
  };
  const next = [
    ...existing.filter((a) => a.email.toLowerCase() !== account.email.toLowerCase()),
    created,
  ];
  localStorage.setItem(LS_KEYS.demoAccounts, JSON.stringify(next));
  return created;
}

export function resetSampleLibraryFlag(): void {
  localStorage.removeItem(LS_KEYS.seeded);
}
