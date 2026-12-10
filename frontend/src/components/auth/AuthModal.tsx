import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { X, Lock, Mail, User, Building, Phone, Sparkles, CheckCircle2 } from 'lucide-react';
import { UserRole } from '../../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
  onSuccessRedirect?: (tab: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, initialMode = 'login', onSuccessRedirect }) => {
  const { login, register, loginAsDemoRole } = useAuth();
  const { t } = useLanguage();

  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>('farmer');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      if (mode === 'login') {
        await login(email, password);
        onClose();
        if (onSuccessRedirect) onSuccessRedirect('landing');
      } else if (mode === 'register') {
        await register({
          email,
          password,
          full_name: fullName,
          role,
          phone,
          organization
        });
        onClose();
        if (onSuccessRedirect) {
          if (role === 'farmer') onSuccessRedirect('farmer');
          else if (role === 'factory') onSuccessRedirect('factory');
          else if (role === 'admin') onSuccessRedirect('admin');
          else onSuccessRedirect('studio');
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during authentication');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoSelect = async (demoRole: UserRole) => {
    setIsSubmitting(true);
    try {
      await loginAsDemoRole(demoRole);
      onClose();
      if (onSuccessRedirect) {
        if (demoRole === 'farmer') onSuccessRedirect('farmer');
        else if (demoRole === 'factory') onSuccessRedirect('factory');
        else if (demoRole === 'admin') onSuccessRedirect('admin');
        else onSuccessRedirect('studio');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Demo login failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden relative">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Tabs */}
        <div className="px-6 pt-6 pb-4 border-b border-slate-100">
          <div className="flex gap-2">
            <button
              onClick={() => { setMode('login'); setErrorMsg(''); }}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
                mode === 'login' ? 'bg-forest text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {t('sign_in')}
            </button>
            <button
              onClick={() => { setMode('register'); setErrorMsg(''); }}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
                mode === 'register' ? 'bg-forest text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {t('sign_up')}
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6">
          
          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          {mode === 'forgot' ? (
            <div className="text-center py-4">
              <h3 className="text-sm font-bold text-slate-900 mb-2">Reset Password</h3>
              <p className="text-xs text-slate-500 mb-4">
                Enter your registered email and we'll send a password recovery token.
              </p>
              {!forgotSent ? (
                <form onSubmit={(e) => { e.preventDefault(); setForgotSent(true); }} className="space-y-3">
                  <input
                    type="email"
                    required
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-forest text-white font-bold text-xs hover:bg-forest-dark transition"
                  >
                    Send Recovery Link
                  </button>
                </form>
              ) : (
                <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs font-medium">
                  Password reset link sent to {email}. (Demo mode simulation).
                </div>
              )}
              <button
                onClick={() => setMode('login')}
                className="mt-4 text-xs font-semibold text-emerald-700 hover:underline"
              >
                Back to Sign In
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              
              {mode === 'register' && (
                <>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Select Role</label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['farmer', 'factory', 'analyst', 'admin'] as UserRole[]).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setRole(r)}
                          className={`p-2 rounded-xl text-xs font-bold border transition text-center capitalize ${
                            role === r ? 'border-emerald-600 bg-emerald-50 text-emerald-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Full Name</label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        required
                        placeholder="John Doe"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Organization</label>
                      <input
                        type="text"
                        placeholder="Farm or Co."
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Phone</label>
                      <input
                        type="tel"
                        placeholder="+20 100 000 0000"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="user@agrimind.ai"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold text-slate-700 uppercase">Password</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      className="text-[11px] font-semibold text-emerald-700 hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-forest hover:bg-forest-dark text-white font-bold text-xs shadow-md shadow-forest/20 transition disabled:opacity-50"
              >
                {isSubmitting ? t('loading') : mode === 'login' ? t('sign_in') : t('sign_up')}
              </button>

            </form>
          )}

          {/* Quick 1-Click Demo Section */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Or Instantly Test with Pre-Loaded Demo Roles:</span>
            </div>
            
            <div className="grid grid-cols-2 gap-2 text-left">
              <button
                type="button"
                onClick={() => handleDemoSelect('farmer')}
                className="p-2 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 transition text-xs"
              >
                <span className="font-bold block text-slate-900">🌾 Ahmed Mansour</span>
                <span className="text-[10px] text-slate-500">Farmer Demo</span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoSelect('factory')}
                className="p-2 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 transition text-xs"
              >
                <span className="font-bold block text-slate-900">🏭 Maged El-Sayed</span>
                <span className="text-[10px] text-slate-500">Factory VP Demo</span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoSelect('analyst')}
                className="p-2 rounded-xl bg-slate-50 hover:bg-amber-50 border border-slate-200 hover:border-amber-300 transition text-xs"
              >
                <span className="font-bold block text-slate-900">🔬 Dr. Karim Zaki</span>
                <span className="text-[10px] text-slate-500">Data Analyst Demo</span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoSelect('admin')}
                className="p-2 rounded-xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 transition text-xs"
              >
                <span className="font-bold block text-slate-900">⚡ Sarah Mostafa</span>
                <span className="text-[10px] text-slate-500">Administrator Demo</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
