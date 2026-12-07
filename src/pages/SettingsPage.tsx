import React, { useEffect, useState } from 'react';
import { CheckCircle2, Database, Moon, ShieldAlert, Sun, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { useTheme } from '../context/ThemeContext';
import type { UserPreferences, UserProfile } from '../types/research';
import { fetchApiHealth, type HealthStatus } from '../services/aiClient';
import { formatFileSize } from '../utils/validation';

interface SettingsPageProps {
  user: UserProfile;
  preferences: UserPreferences;
  storageBytes: number;
  onUpdateProfile: (next: UserProfile) => void;
  onUpdatePreferences: (next: UserPreferences) => void;
  onClearAllData: () => Promise<void>;
  onRestoreSamples: () => Promise<void>;
  onSignOut: () => void;
}

export function SettingsPage({
  user,
  preferences,
  storageBytes,
  onUpdateProfile,
  onUpdatePreferences,
  onClearAllData,
  onRestoreSamples,
  onSignOut,
}: SettingsPageProps) {
  const { theme, setTheme } = useTheme();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [institution, setInstitution] = useState(user.institution);
  const [role, setRole] = useState(user.role);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [clearModalOpen, setClearModalOpen] = useState(false);

  useEffect(() => {
    fetchApiHealth()
      .then(setHealth)
      .catch(() => setHealth(null));
  }, []);

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    onUpdateProfile({
      ...user,
      name: name.trim(),
      email: email.trim(),
      institution: institution.trim() || 'Independent Researcher',
      role: role.trim() || 'Researcher',
    });
    setSavedNotice('Profile saved locally.');
    setTimeout(() => setSavedNotice(null), 2500);
  };

  const inputClass =
    'w-full h-10 px-3 text-sm bg-white dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#263244] rounded-lg text-[#0F172A] dark:text-[#F8FAFC] focus:outline-none focus:border-[#6366F1] dark:focus:border-[#818CF8]';

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          Settings
        </h1>
        <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
          Manage appearance theme, researcher profile, AI response preferences, security
          disclosures, and local browser storage.
        </p>
      </div>

      {savedNotice && (
        <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Appearance Theme Selector */}
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Appearance Theme
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
              Saved in localStorage and applied across every ResearchMind screen.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#263244] rounded-lg shrink-0">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                theme === 'light'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" aria-hidden="true" />
              Light Mode
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                theme === 'dark'
                  ? 'bg-[#1E293B] text-[#F8FAFC] shadow-xs'
                  : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              Dark Mode
            </button>
          </div>
        </div>
      </Card>

      {/* Profile Information */}
      <Card>
        <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
          Profile Information
        </h2>
        <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
          Displayed in your workspace header and exported PDF summaries.
        </p>

        <form onSubmit={handleProfileSave} className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="set-name"
              className="block text-xs font-medium text-[#0F172A] dark:text-[#F8FAFC] mb-1"
            >
              Full Name
            </label>
            <input
              id="set-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label
              htmlFor="set-email"
              className="block text-xs font-medium text-[#0F172A] dark:text-[#F8FAFC] mb-1"
            >
              Email Address
            </label>
            <input
              id="set-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label
              htmlFor="set-inst"
              className="block text-xs font-medium text-[#0F172A] dark:text-[#F8FAFC] mb-1"
            >
              Institution / Lab
            </label>
            <input
              id="set-inst"
              type="text"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label
              htmlFor="set-role"
              className="block text-xs font-medium text-[#0F172A] dark:text-[#F8FAFC] mb-1"
            >
              Academic Role
            </label>
            <input
              id="set-role"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <Button type="submit" size="sm">
              Save Profile
            </Button>
          </div>
        </form>
      </Card>

      {/* AI & Citation Preferences */}
      <Card>
        <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
          Research & Token Preferences
        </h2>
        <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
          Optimize response length and citation formatting for your workflow.
        </p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="pref-length"
              className="block text-xs font-medium text-[#0F172A] dark:text-[#F8FAFC] mb-1"
            >
              Chat Response Length
            </label>
            <select
              id="pref-length"
              value={preferences.responseLength}
              onChange={(e) => {
                onUpdatePreferences({
                  ...preferences,
                  responseLength: e.target.value as 'concise' | 'detailed',
                });
                setSavedNotice('Preferences updated.');
                setTimeout(() => setSavedNotice(null), 2000);
              }}
              className={inputClass}
            >
              <option value="concise">Concise (Credit-efficient, under 220 words)</option>
              <option value="detailed">Detailed (2–4 analytical paragraphs)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="pref-citation"
              className="block text-xs font-medium text-[#0F172A] dark:text-[#F8FAFC] mb-1"
            >
              Citation Format Preference
            </label>
            <select
              id="pref-citation"
              value={preferences.citationStyle}
              onChange={(e) => {
                onUpdatePreferences({
                  ...preferences,
                  citationStyle: e.target.value as 'APA' | 'IEEE' | 'MLA',
                });
                setSavedNotice('Preferences updated.');
                setTimeout(() => setSavedNotice(null), 2000);
              }}
              className={inputClass}
            >
              <option value="APA">APA (Page-referenced)</option>
              <option value="IEEE">IEEE</option>
              <option value="MLA">MLA</option>
            </select>
          </div>
        </div>

        <label className="mt-4 flex items-center gap-2.5 text-sm text-[#0F172A] dark:text-[#F8FAFC] cursor-pointer">
          <input
            type="checkbox"
            checked={preferences.autoSuggestQuestions}
            onChange={(e) =>
              onUpdatePreferences({
                ...preferences,
                autoSuggestQuestions: e.target.checked,
              })
            }
            className="rounded border-[#E2E8F0] dark:border-[#263244] text-[#6366F1] focus:ring-[#6366F1]"
          />
          Show suggested starter questions in empty chat threads
        </label>
      </Card>

      {/* Account & Security Settings */}
      <Card>
        <div className="flex items-start gap-3">
          <ShieldAlert
            className="w-5 h-5 text-[#6366F1] dark:text-[#818CF8] mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <div className="flex-1 space-y-2">
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Account, Security & Server AI Configuration
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
              This workspace uses{' '}
              <span className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Local Demo Mode
              </span>{' '}
              stored in your browser. It is not backed by an external OAuth or production
              identity service. All Gemini API requests run securely through the backend server
              so API keys are never exposed in browser code.
            </p>
            <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#263244] rounded-lg">
                <p className="text-[#64748B] dark:text-[#94A3B8]">Configured Server Model</p>
                <p className="mt-0.5 font-mono font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  {health?.model ?? 'gemini-4-hydrogen'}
                </p>
              </div>
              <div className="p-3 bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#263244] rounded-lg">
                <p className="text-[#64748B] dark:text-[#94A3B8]">Server Gemini Credentials</p>
                <p
                  className={`mt-0.5 font-semibold ${
                    health?.apiKeyConfigured
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {health
                    ? health.apiKeyConfigured
                      ? 'Configured via environment variable'
                      : 'Not configured (set GEMINI_API_KEY on server)'
                    : 'Checking server status…'}
                </p>
              </div>
            </div>
            <div className="pt-3">
              <Button variant="secondary" size="sm" onClick={onSignOut}>
                Sign Out of Local Session
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Clear Local Data */}
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Database
              className="w-5 h-5 text-[#64748B] dark:text-[#94A3B8] mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Local Browser Storage
              </h2>
              <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                Documents, PDF blobs, summaries, and chat history are stored in IndexedDB (
                <span className="font-mono tabular-nums">
                  {formatFileSize(storageBytes)}
                </span>{' '}
                estimated browser origin usage).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              onClick={async () => {
                await onRestoreSamples();
                setSavedNotice('Sample papers restored.');
                setTimeout(() => setSavedNotice(null), 2500);
              }}
            >
              Restore Sample Papers
            </Button>
            <Button
              variant="danger"
              size="sm"
              icon={<Trash2 className="w-4 h-4" aria-hidden="true" />}
              onClick={() => setClearModalOpen(true)}
            >
              Clear Local Data
            </Button>
          </div>
        </div>
      </Card>

      <Modal
        open={clearModalOpen}
        onClose={() => setClearModalOpen(false)}
        title="Clear All Local Research Data"
        description="This permanently removes all uploaded PDFs, extracted pages, summaries, comparisons, gap analyses, and conversations from this browser."
      >
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={() => setClearModalOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={async () => {
              setClearModalOpen(false);
              await onClearAllData();
              setSavedNotice('All local research data cleared.');
            }}
          >
            Yes, Clear Everything
          </Button>
        </div>
      </Modal>
    </div>
  );
}
