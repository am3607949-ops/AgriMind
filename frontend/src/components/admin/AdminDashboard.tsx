import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { 
  ShieldCheck, Users, AlertCircle, CheckCircle2, 
  XCircle, Activity, Cpu, Server, Database, RefreshCw 
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [users, setUsers] = useState<any[]>([]);
  const [systemHealth, setSystemHealth] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [userList, health] = await Promise.all([
        api.getAdminUsers(),
        api.getSystemHealth(),
      ]);
      setUsers(Array.isArray(userList) ? userList : []);
      setSystemHealth(health && health.metrics ? health : null);
    } catch (err) {
      console.error('Failed to load admin telemetry:', err);
      setUsers([]);
      setSystemHealth(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user?.id, user?.role]);

  const handleToggleStatus = async (userId: number) => {
    await api.toggleUserStatus(userId);
    fetchData();
  };

  const handleToggleVerify = async (userId: number) => {
    await api.toggleUserVerification(userId);
    fetchData();
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 text-white p-6 rounded-3xl shadow-sm">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold mb-2 border border-purple-500/30">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Platform Operations & Security Command</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            System Administration Center
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Monitor ecosystem participants, moderate commodity listings, oversee AI match execution, and review security audit trails.
          </p>
        </div>

        <button
          onClick={fetchData}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-2 transition self-start md:self-auto shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh Health</span>
        </button>
      </div>

      {/* System Telemetry Metrics */}
      {systemHealth && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500">API Response Latency</span>
            <p className="text-2xl font-black font-mono text-emerald-600 mt-1">{systemHealth.api_response_time_ms} ms</p>
            <p className="text-[10px] text-slate-400 mt-1">{systemHealth.status}</p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500">Registered Entities</span>
            <p className="text-2xl font-black font-mono text-slate-900 mt-1">{systemHealth.metrics?.total_users}</p>
            <p className="text-[10px] text-slate-400 mt-1">Farmers, Factories, Admins</p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500">Active Listings & Demands</span>
            <p className="text-2xl font-black font-mono text-slate-900 mt-1">
              {(systemHealth.metrics?.active_listings || 0) + (systemHealth.metrics?.open_requests || 0)}
            </p>
            <p className="text-[10px] text-slate-400 mt-1">Live market liquidity</p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500">Total Datasets Ingested</span>
            <p className="text-2xl font-black font-mono text-purple-700 mt-1">{systemHealth.metrics?.total_datasets}</p>
            <p className="text-[10px] text-slate-400 mt-1">In Studio repository</p>
          </div>
        </div>
      )}

      {/* User Management Table */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-600" />
            <span>Platform Participants & Access Control</span>
          </h2>
          <span className="text-xs text-slate-500 font-medium">{users.length} Registered Accounts</span>
        </div>

        <div className="overflow-x-auto custom-scrollbar border border-slate-100 rounded-2xl">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="p-3.5">User</th>
                <th className="p-3.5">Role</th>
                <th className="p-3.5">Organization</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Verification</th>
                <th className="p-3.5 text-right">Moderation Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50 transition">
                  <td className="p-3.5">
                    <p className="font-bold text-slate-900">{u.full_name}</p>
                    <p className="text-[11px] text-slate-400">{u.email}</p>
                  </td>
                  <td className="p-3.5">
                    <span className="px-2 py-0.5 rounded-full font-bold uppercase text-[10px] bg-slate-100 text-slate-800">
                      {u.role}
                    </span>
                  </td>
                  <td className="p-3.5 text-slate-600 truncate max-w-xs">{u.organization || 'Independent'}</td>
                  <td className="p-3.5">
                    <span className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                      u.is_active ? 'text-emerald-700' : 'text-rose-600'
                    }`}>
                      {u.is_active ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                      <span>{u.is_active ? 'Active' : 'Suspended'}</span>
                    </span>
                  </td>
                  <td className="p-3.5">
                    <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                      u.is_verified ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {u.is_verified ? 'Verified Entity' : 'Pending Review'}
                    </span>
                  </td>
                  <td className="p-3.5 text-right space-x-2">
                    <button
                      onClick={() => handleToggleVerify(u.id)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold text-slate-700"
                    >
                      {u.is_verified ? 'Unverify' : 'Verify'}
                    </button>
                    <button
                      onClick={() => handleToggleStatus(u.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                        u.is_active ? 'bg-rose-50 text-rose-700 hover:bg-rose-100' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      }`}
                    >
                      {u.is_active ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI Operations & Audit Trail */}
      {systemHealth?.audit_logs && (
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-600" />
            <span>AI Operations Audit Trail & System Event Log</span>
          </h2>

          <div className="space-y-2">
            {systemHealth.audit_logs.map((log: any, idx: number) => (
              <div key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <div>
                    <span className="font-bold text-slate-900">{log.action}</span>
                    <span className="text-slate-500 ml-2 text-[11px]">{log.details}</span>
                  </div>
                </div>
                <div className="text-[10px] font-mono text-slate-400">
                  {log.timestamp}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
