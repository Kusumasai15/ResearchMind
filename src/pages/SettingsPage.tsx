import React, { useEffect, useState } from 'react';
import { CheckCircle2, Database, ShieldAlert, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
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

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage researcher profile, AI response preferences, security disclosures, and local
          browser storage.
        </p>
      </div>

      {savedNotice && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Profile Information */}
      <Card>
        <h2 className="text-base font-semibold text-slate-900">Profile Information</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Displayed in your workspace header and exported PDF summaries.
        </p>

        <form onSubmit={handleProfileSave} className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="set-name" className="block text-xs font-medium text-slate-700 mb-1">
              Full Name
            </label>
            <input
              id="set-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
            />
          </div>
          <div>
            <label htmlFor="set-email" className="block text-xs font-medium text-slate-700 mb-1">
              Email Address
            </label>
            <input
              id="set-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
            />
          </div>
          <div>
            <label htmlFor="set-inst" className="block text-xs font-medium text-slate-700 mb-1">
              Institution / Lab
            </label>
            <input
              id="set-inst"
              type="text"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
            />
          </div>
          <div>
            <label htmlFor="set-role" className="block text-xs font-medium text-slate-700 mb-1">
              Academic Role
            </label>
            <input
              id="set-role"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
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
        <h2 className="text-base font-semibold text-slate-900">Research & Token Preferences</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Optimize response length and citation formatting for your workflow.
        </p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="pref-length"
              className="block text-xs font-medium text-slate-700 mb-1"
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
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
            >
              <option value="concise">Concise (Credit-efficient, under 220 words)</option>
              <option value="detailed">Detailed (2–4 analytical paragraphs)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="pref-citation"
              className="block text-xs font-medium text-slate-700 mb-1"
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
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
            >
              <option value="APA">APA (Page-referenced)</option>
              <option value="IEEE">IEEE</option>
              <option value="MLA">MLA</option>
            </select>
          </div>
        </div>

        <label className="mt-4 flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={preferences.autoSuggestQuestions}
            onChange={(e) =>
              onUpdatePreferences({
                ...preferences,
                autoSuggestQuestions: e.target.checked,
              })
            }
            className="rounded border-slate-300 text-indigo-700 focus:ring-indigo-600"
          />
          Show suggested starter questions in empty chat threads
        </label>
      </Card>

      {/* Account & Security Settings */}
      <Card>
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-indigo-700 mt-0.5 shrink-0" aria-hidden="true" />
          <div className="flex-1 space-y-2">
            <h2 className="text-base font-semibold text-slate-900">
              Account, Security & Server AI Configuration
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              This workspace uses <span className="font-semibold">Local Demo Mode</span>{' '}
              stored in your browser. It is not backed by an external OAuth or production
              identity service. All Gemini API requests run securely through the backend server
              so API keys are never exposed in browser code.
            </p>
            <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <p className="text-slate-500">Configured Server Model</p>
                <p className="mt-0.5 font-mono font-semibold text-slate-900">
                  {health?.model ?? 'gemini-4-hydrogen'}
                </p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <p className="text-slate-500">Server Gemini Credentials</p>
                <p
                  className={`mt-0.5 font-semibold ${
                    health?.apiKeyConfigured ? 'text-emerald-700' : 'text-amber-700'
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
            <Database className="w-5 h-5 text-slate-600 mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Local Browser Storage
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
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
