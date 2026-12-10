import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { 
  Sprout, Globe, Bell, User as UserIcon, LogOut, ShieldCheck, 
  ChevronDown, Cpu, Sparkles 
} from 'lucide-react';
import { UserRole } from '../../types';

interface NavbarProps {
  onOpenAuth: (initialMode?: 'login' | 'register') => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenAuth, activeTab, setActiveTab }) => {
  const { user, logout, loginAsDemoRole } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'farmer':
        return { label: t('farmer'), bg: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
      case 'factory':
        return { label: t('factory'), bg: 'bg-blue-100 text-blue-800 border-blue-300' };
      case 'admin':
        return { label: t('admin'), bg: 'bg-purple-100 text-purple-800 border-purple-300' };
      case 'analyst':
        return { label: t('analyst'), bg: 'bg-amber-100 text-amber-800 border-amber-300' };
      default:
        return { label: role, bg: 'bg-gray-100 text-gray-800 border-gray-300' };
    }
  };

  const notifications = [
    { id: 1, title: 'AI Match Calculated', text: 'New 94.5% compatibility match found for Valencia Oranges', time: '10m ago' },
    { id: 2, title: 'Escrow Confirmed', text: 'Order AGRI-8842 payment of $32,000 locked in escrow', time: '1h ago' },
    { id: 3, title: 'Dataset Profile Ready', text: 'Egypt Crop Production 2025 analyzed with 0 duplicate rows', time: '3h ago' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Platform Name */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('landing')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-forest to-emerald-brand flex items-center justify-center text-white shadow-md shadow-emerald-900/20">
              <Sprout className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold tracking-tight text-slate-900 font-sans">
                  Agri<span className="text-emerald-brand">Mind</span><span className="text-forest text-sm font-black ml-0.5 px-1.5 py-0.5 bg-agrigreen-100 rounded-md">AI</span>
                </span>
              </div>
              <span className="text-[10px] text-slate-500 font-medium block tracking-wider uppercase">
                Enterprise Agro Ecosystem
              </span>
            </div>
          </div>

          {/* Quick AI Engine Status Indicator */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-emerald-50 border border-emerald-200/80 rounded-full text-xs font-medium text-emerald-800">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <Cpu className="w-3.5 h-3.5 text-emerald-600" />
            <span>AI Match Engine: Active</span>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-3">
            
            {/* Language Switcher */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition"
              title="Toggle English / العربية"
            >
              <Globe className="w-4 h-4 text-emerald-600" />
              <span>{language === 'en' ? 'العربية' : 'English'}</span>
            </button>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white"></span>
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">Notifications</span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded-full">3 New</span>
                  </div>
                  <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto custom-scrollbar">
                    {notifications.map((n) => (
                      <div key={n.id} className="p-3 hover:bg-slate-50 transition cursor-pointer">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                          <span>{n.title}</span>
                          <span className="text-[10px] text-slate-400 font-normal">{n.time}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 leading-snug">{n.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Demo Role Switcher (Always available for testing all 4 roles) */}
            <div className="relative">
              <button
                onClick={() => setShowRoleMenu(!showRoleMenu)}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-agrigreen-50 border border-agrigreen-200 text-forest text-xs font-semibold hover:bg-agrigreen-100 transition shadow-xs"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>Demo Switcher</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </button>

              {showRoleMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 p-2 z-50 animate-in fade-in">
                  <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 mb-1">
                    Instant Demo Login As:
                  </div>
                  <button
                    onClick={() => { loginAsDemoRole('farmer'); setActiveTab('farmer'); setShowRoleMenu(false); }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-emerald-50 text-xs flex items-center justify-between text-slate-800 transition"
                  >
                    <div>
                      <span className="font-semibold block">🌾 Ahmed (Farmer)</span>
                      <span className="text-[10px] text-slate-400">Delta Harvest Farms</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold">Farmer</span>
                  </button>

                  <button
                    onClick={() => { loginAsDemoRole('factory'); setActiveTab('factory'); setShowRoleMenu(false); }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-blue-50 text-xs flex items-center justify-between text-slate-800 transition"
                  >
                    <div>
                      <span className="font-semibold block">🏭 Maged (Factory)</span>
                      <span className="text-[10px] text-slate-400">Nile Processing Industries</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 bg-blue-100 text-blue-800 rounded font-bold">Factory</span>
                  </button>

                  <button
                    onClick={() => { loginAsDemoRole('analyst'); setActiveTab('studio'); setShowRoleMenu(false); }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-amber-50 text-xs flex items-center justify-between text-slate-800 transition"
                  >
                    <div>
                      <span className="font-semibold block">🔬 Dr. Karim (Analyst)</span>
                      <span className="text-[10px] text-slate-400">Precision Agri Center</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 bg-amber-100 text-amber-800 rounded font-bold">Analyst</span>
                  </button>

                  <button
                    onClick={() => { loginAsDemoRole('admin'); setActiveTab('admin'); setShowRoleMenu(false); }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-purple-50 text-xs flex items-center justify-between text-slate-800 transition"
                  >
                    <div>
                      <span className="font-semibold block">⚡ Sarah (Admin)</span>
                      <span className="text-[10px] text-slate-400">Platform Command</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 bg-purple-100 text-purple-800 rounded font-bold">Admin</span>
                  </button>
                </div>
              )}
            </div>

            {/* Authenticated User / Sign In Button */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 p-1.5 pl-2.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 transition"
                >
                  <div className="text-right hidden sm:block">
                    <span className="text-xs font-semibold text-slate-900 block leading-tight">{user.full_name}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded border font-semibold ${getRoleBadge(user.role).bg}`}>
                      {getRoleBadge(user.role).label}
                    </span>
                  </div>
                  {user.avatar_url ? (
                    <img src={user.avatar_url} alt={user.full_name} className="w-8 h-8 rounded-lg object-cover ring-1 ring-slate-200" />
                  ) : (
                    <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
                      {user.full_name[0]}
                    </div>
                  )}
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 animate-in fade-in">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-900">{user.full_name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                      <div className="mt-1 flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Verified Account</span>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => {
                        if (user.role === 'farmer') setActiveTab('farmer');
                        else if (user.role === 'factory') setActiveTab('factory');
                        else if (user.role === 'admin') setActiveTab('admin');
                        else setActiveTab('studio');
                        setShowUserMenu(false);
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                    >
                      <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                      <span>Role Workspace</span>
                    </button>

                    <button
                      onClick={() => { logout(); setShowUserMenu(false); }}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2 border-t border-slate-100"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{t('logout')}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onOpenAuth('login')}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition"
                >
                  {t('sign_in')}
                </button>
                <button
                  onClick={() => onOpenAuth('register')}
                  className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-emerald-brand hover:bg-forest text-white shadow-sm transition"
                >
                  {t('sign_up')}
                </button>
              </div>
            )}

          </div>

        </div>
      </div>
    </header>
  );
};
