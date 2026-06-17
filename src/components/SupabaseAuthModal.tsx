import React, { useState } from 'react';
import { Mail, Lock, AlertCircle, Sparkles, CheckCircle, Shield, X } from 'lucide-react';

interface SupabaseAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: { email: string; id: string }) => void;
}

export const SupabaseAuthModal: React.FC<SupabaseAuthModalProps> = ({ isOpen, onClose, onAuthSuccess }) => {
  const [tab, setTab] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [dbStatus, setDbStatus] = useState<{ configured: boolean; connected: boolean; error?: string } | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      fetch('/api/supabase-status')
        .then(res => res.json())
        .then(data => setDbStatus(data))
        .catch(() => {});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email.trim() || !email.includes('@')) {
      setError('Please provide a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    const endpoint = tab === 'signup' ? '/api/auth/signup' : '/api/auth/signin';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `Failed to authenticate via Supabase.`);
      }

      if (tab === 'signup') {
        setSuccess('✨ Account created successfully! You can now log in.');
        setTab('signin');
        setPassword('');
      } else {
        if (data.user) {
          onAuthSuccess({ email: data.user.email || email, id: data.user.id });
          onClose();
        } else {
          throw new Error('Supabase authentication returned an empty user.');
        }
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected authentication error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in font-sans">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl relative">
        {/* Header Tab Bar */}
        <div className="flex border-b border-slate-800 bg-slate-950/40 p-1">
          <button
            type="button"
            onClick={() => {
              setTab('signin');
              setError(null);
              setSuccess(null);
            }}
            className={`flex-1 py-3 text-xs font-bold transition-all rounded-2xl cursor-pointer ${
              tab === 'signin' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-300'
            }`}
          >
            Sign In with Supabase
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('signup');
              setError(null);
              setSuccess(null);
            }}
            className={`flex-1 py-3 text-xs font-bold transition-all rounded-2xl cursor-pointer ${
              tab === 'signup' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-300'
            }`}
          >
            Create Account (Sign Up)
          </button>
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          type="button"
          className="absolute top-4 right-4 text-slate-500 hover:text-white font-bold text-xs cursor-pointer z-10 p-1 bg-slate-800 rounded-full hover:bg-slate-700"
        >
          <X className="w-3 h-3" />
        </button>

        <div className="p-6 md:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-11 h-11 bg-indigo-500/10 text-indigo-400 rounded-full flex items-center justify-center mx-auto border border-indigo-500/20">
              <Shield className="w-5.5 h-5.5 text-indigo-400 animate-pulse" />
            </div>
            <h3 className="text-xl font-bold text-white tracking-tight">
              {tab === 'signin' ? 'Welcome Back' : 'Get Started with Supabase'}
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed max-w-xs mx-auto">
              {tab === 'signin'
                ? 'Sign in to access your custom developer portfolios and cloud projects.'
                : 'Create an account to persist your CV metadata directly into remote tables.'}
            </p>
          </div>

          {/* Database Connection Status Label */}
          {dbStatus && (
            <div className={`p-3.5 rounded-2xl border text-left text-xs transition-all ${
              dbStatus.configured 
                ? 'bg-indigo-950/40 border-indigo-500/20 text-indigo-300' 
                : 'bg-amber-500/10 border-amber-500/15 text-amber-300'
            }`}>
              <div className="flex items-center gap-1.5 font-bold mb-1">
                <span className={`w-1.5 h-1.5 rounded-full ${
                  dbStatus.configured ? 'bg-indigo-400 animate-pulse' : 'bg-amber-400 animate-pulse'
                }`} />
                <span className="tracking-wide">
                  {dbStatus.configured ? 'Supabase Database Active' : 'Developer Sandbox Mode'}
                </span>
              </div>
              <p className="text-[10px] leading-normal opacity-90 font-sans">
                {dbStatus.configured 
                  ? 'All user credentials and portfolio records will synchronize with your live cloud tables.'
                  : 'Using localized mock database handles. Fully register & sign in to test features instantly. Configure SUPABASE_URL in Settings.'}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full text-xs pl-10 pr-3 py-3 bg-slate-950 border border-slate-800 text-white rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all placeholder:text-slate-600 font-mono"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full text-xs pl-10 pr-3 py-3 bg-slate-950 border border-slate-800 text-white rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all placeholder:text-slate-600 font-mono"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-950/40 border border-red-900/50 rounded-xl text-left flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-400" />
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-red-300">Authentication Failed</p>
                  <p className="text-[10px] leading-normal text-red-400/90 font-mono">{error}</p>
                </div>
              </div>
            )}

            {success && (
              <div className="p-3 bg-emerald-950/40 border border-emerald-900/50 rounded-xl text-left flex items-start gap-2.5">
                <CheckCircle className="w-4 h-4 mt-0.5 shrink-0 text-emerald-400" />
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-emerald-300">Success</p>
                  <p className="text-[10px] leading-normal text-emerald-400/90">{success}</p>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow cursor-pointer uppercase tracking-wider"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                  <span>{tab === 'signin' ? 'Log In with Supabase' : 'Sign Up with Supabase'}</span>
                </>
              )}
            </button>
          </form>

          <p className="text-[10px] text-center text-slate-500">
            Powered securely by Supabase Authentication Node APIs with encrypted database parity.
          </p>
        </div>
      </div>
    </div>
  );
};
