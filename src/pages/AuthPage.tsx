import React, { useState } from 'react';
import { ArrowLeft, BookOpen, Eye, EyeOff, Info } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import type { UserProfile } from '../types/research';
import {
  DEFAULT_DEMO_USER,
  getDemoAccounts,
  registerDemoAccount,
} from '../services/storage';
import { validateLoginForm, validateRegisterForm } from '../utils/validation';

interface AuthPageProps {
  onSuccess: (user: UserProfile) => void;
  onBackToLanding: () => void;
}

export function AuthPage({ onSuccess, onBackToLanding }: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginErrors, setLoginErrors] = useState<Record<string, string>>({});
  const [authFailure, setAuthFailure] = useState<string | null>(null);

  // Register state
  const [name, setName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [institution, setInstitution] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [regErrors, setRegErrors] = useState<Record<string, string>>({});

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthFailure(null);
    const check = validateLoginForm(loginEmail, loginPassword);
    setLoginErrors(check.errors);
    if (!check.valid) return;

    const normalizedEmail = loginEmail.trim().toLowerCase();
    const accounts = getDemoAccounts();
    const match = accounts.find((a) => a.email.toLowerCase() === normalizedEmail);

    if (!match) {
      if (normalizedEmail === DEFAULT_DEMO_USER.email && loginPassword === 'demo1234') {
        onSuccess(DEFAULT_DEMO_USER);
        return;
      }
      setAuthFailure(
        'No local demo account matches that email. Register a new local profile or enter the Demo Researcher Workspace below.'
      );
      return;
    }

    if (match.password !== loginPassword) {
      setAuthFailure('Incorrect password for this local demo account.');
      return;
    }

    onSuccess({
      id: match.id,
      name: match.name,
      email: match.email,
      institution: match.institution,
      role: match.role,
      isDemoUser: true,
    });
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthFailure(null);
    const check = validateRegisterForm({
      name,
      email: regEmail,
      password: regPassword,
      confirmPassword,
      institution,
    });
    setRegErrors(check.errors);
    if (!check.valid) return;

    const created = registerDemoAccount({
      name: name.trim(),
      email: regEmail.trim(),
      password: regPassword,
      institution: institution.trim(),
      role: 'Academic Researcher',
    });

    onSuccess({
      id: created.id,
      name: created.name,
      email: created.email,
      institution: created.institution,
      role: created.role,
      isDemoUser: true,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-10 px-4 sm:px-6">
      <div className="max-w-md w-full mx-auto">
        <button
          type="button"
          onClick={onBackToLanding}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Overview
        </button>

        <div className="flex items-center gap-2.5 mb-6">
          <span className="flex items-center justify-center w-9 h-9 rounded-lg bg-indigo-700 text-white">
            <BookOpen className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900">ResearchMind</h1>
            <p className="text-xs text-slate-500">Academic Research Workspace</p>
          </div>
        </div>

        {/* Honest Local Demo Mode disclosure */}
        <div className="mb-5 p-3.5 bg-indigo-50/70 border border-indigo-200 rounded-xl flex items-start gap-2.5">
          <Info className="w-4 h-4 text-indigo-700 mt-0.5 shrink-0" aria-hidden="true" />
          <div className="text-xs text-indigo-950 leading-relaxed">
            <span className="font-semibold">Local Demo Mode:</span> No external auth
            provider is configured, so accounts created here are stored locally in your
            browser for evaluation rather than production security.
          </div>
        </div>

        <Card padding="lg">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setAuthFailure(null);
              }}
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setAuthFailure(null);
              }}
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Create Account
            </button>
          </div>

          {authFailure && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800"
            >
              {authFailure}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Academic Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="researcher@university.edu"
                  className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
                />
                {loginErrors.email && (
                  <p className="mt-1 text-xs text-rose-700">{loginErrors.email}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setForgotOpen(true)}
                    className="text-xs text-indigo-700 hover:text-indigo-800 font-medium cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full h-10 pl-3 pr-10 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {loginErrors.password && (
                  <p className="mt-1 text-xs text-rose-700">{loginErrors.password}</p>
                )}
              </div>

              <Button type="submit" className="w-full">
                Sign In to Workspace
              </Button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="reg-name"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Full Name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Dr. Ada Lovelace"
                  className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
                />
                {regErrors.name && (
                  <p className="mt-1 text-xs text-rose-700">{regErrors.name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Academic Email
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="ada@university.edu"
                  className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
                />
                {regErrors.email && (
                  <p className="mt-1 text-xs text-rose-700">{regErrors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-inst"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Institution / Lab
                </label>
                <input
                  id="reg-inst"
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="Department of Computer Science"
                  className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
                />
                {regErrors.institution && (
                  <p className="mt-1 text-xs text-rose-700">{regErrors.institution}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-password"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Password (min. 8 characters)
                </label>
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Create a password"
                    className="w-full h-10 pl-3 pr-10 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {regErrors.password && (
                  <p className="mt-1 text-xs text-rose-700">{regErrors.password}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-confirm"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Confirm Password
                </label>
                <input
                  id="reg-confirm"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
                />
                {regErrors.confirmPassword && (
                  <p className="mt-1 text-xs text-rose-700">{regErrors.confirmPassword}</p>
                )}
              </div>

              <Button type="submit" className="w-full">
                Create Local Profile
              </Button>
            </form>
          )}

          <div className="mt-6 pt-5 border-t border-slate-200">
            <Button
              variant="secondary"
              className="w-full"
              onClick={() => onSuccess(DEFAULT_DEMO_USER)}
            >
              Continue with Demo Researcher Account
            </Button>
            <p className="mt-2 text-[11px] text-center text-slate-500">
              Demo credentials: {DEFAULT_DEMO_USER.email} / demo1234
            </p>
          </div>
        </Card>
      </div>

      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Local Demo Password Reset"
        description="Information about demo account credentials"
      >
        <p className="text-sm text-slate-600 leading-relaxed">
          ResearchMind is running in Local Demo Mode without an email delivery server. You
          can create a new local profile via the Create Account tab or enter immediately with
          the Demo Researcher Account button.
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setForgotOpen(false)}>
            Close
          </Button>
          <Button
            onClick={() => {
              setForgotOpen(false);
              onSuccess(DEFAULT_DEMO_USER);
            }}
          >
            Enter Demo Workspace
          </Button>
        </div>
      </Modal>
    </div>
  );
}
