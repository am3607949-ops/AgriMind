import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { 
  Home, Tractor, Factory, GitMerge, FileSpreadsheet, 
  BrainCircuit, Truck, BarChart3, ShieldCheck, ChevronRight
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  collapsed?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { user } = useAuth();
  const { t } = useLanguage();

  const navItems = [
    { id: 'landing', label: t('nav_landing'), icon: Home },
    { id: 'farmer', label: t('nav_farmer'), icon: Tractor, badge: 'Crops' },
    { id: 'factory', label: t('nav_factory'), icon: Factory, badge: 'Procure' },
    { id: 'matching', label: t('nav_matching'), icon: GitMerge, badge: 'AI Score' },
    { id: 'studio', label: t('nav_studio'), icon: FileSpreadsheet, badge: 'Core' },
    { id: 'intelligence', label: t('nav_intelligence'), icon: BrainCircuit, badge: 'ML' },
    { id: 'orders', label: t('nav_orders'), icon: Truck, badge: 'Escrow' },
    { id: 'analytics', label: t('nav_analytics'), icon: BarChart3, badge: 'Live' },
    { id: 'admin', label: t('nav_admin'), icon: ShieldCheck, roleRestricted: 'admin' },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 min-h-[calc(100vh-4rem)] border-r border-slate-800 transition-all select-none">
      
      {/* Current Workspace User Role Card */}
      {user && (
        <div className="p-4 mx-3 mt-3 rounded-xl bg-slate-800/80 border border-slate-700/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-sm">
              {user.role === 'farmer' && '🌾'}
              {user.role === 'factory' && '🏭'}
              {user.role === 'analyst' && '🔬'}
              {user.role === 'admin' && '⚡'}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">{user.full_name}</p>
              <p className="text-[11px] text-emerald-400 capitalize font-medium">{user.role} Workspace</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto custom-scrollbar">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Platform Modules
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                isActive
                  ? 'bg-gradient-to-r from-emerald-600 to-forest text-white shadow-md shadow-emerald-950/40 font-bold'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/70'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-emerald-200' : 'text-slate-400 group-hover:text-slate-200'}`} />
                <span>{item.label}</span>
              </div>
              
              <div className="flex items-center gap-1.5">
                {item.badge && (
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold uppercase ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}>
                    {item.badge}
                  </span>
                )}
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-emerald-200" />}
              </div>
            </button>
          );
        })}
      </nav>

      {/* Bottom Ecosystem Status Card */}
      <div className="p-3 m-3 rounded-xl bg-slate-800/50 border border-slate-800 text-[11px] text-slate-400">
        <div className="flex items-center justify-between mb-1">
          <span className="font-semibold text-slate-300">AgriMind AI v2.0</span>
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
        </div>
        <p className="text-[10px] text-slate-500 leading-relaxed">
          PostgreSQL/SQLite engine with Scikit-Learn 1.7 & Pandas analytics runtime.
        </p>
      </div>

    </aside>
  );
};
