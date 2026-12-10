import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { 
  BarChart3, TrendingUp, Users, Factory, Package, 
  DollarSign, Download, Filter, MapPin, RefreshCw, Printer
} from 'lucide-react';
import { 
  ResponsiveContainer, BarChart, Bar, LineChart, Line, 
  AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, Legend 
} from 'recharts';

export const AnalyticsDashboard: React.FC = () => {
  const { t } = useLanguage();

  const [data, setData] = useState<any>(null);
  const [crops, setCrops] = useState<any[]>([]);
  const [cropFilter, setCropFilter] = useState('');
  const [regionFilter, setRegionFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchAnalytics = async () => {
    try {
      setIsLoading(true);
      const [dash, cropList] = await Promise.all([
        api.getAnalyticsDashboard(cropFilter, regionFilter),
        api.getCrops(),
      ]);
      setData(dash);
      setCrops(cropList);
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [cropFilter, regionFilter]);

  const handleExportCSV = () => {
    if (!data?.supply_vs_demand) return;
    const headers = ['Crop', 'Supply_Tons', 'Demand_Tons', 'Deficit_Surplus_Tons', 'Avg_Price_USD'];
    const rows = data.supply_vs_demand.map((r: any) => [
      `"${r.crop}"`,
      r.supply_tons,
      r.demand_tons,
      r.deficit_surplus,
      r.avg_price
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e: any) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `agrimind_analytics_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-agrigreen-100 text-forest text-xs font-bold mb-2">
            <BarChart3 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Real-Time Relational Database Telemetry</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Central Platform Analytics
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Live ecosystem KPIs measuring aggregate tonnage supply, factory purchase deficits, escrow traded volume, and regional hub output.
          </p>
        </div>

        {/* Filter Controls & Exports */}
        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto shrink-0">
          <select
            value={cropFilter}
            onChange={(e) => setCropFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white"
          >
            <option value="">All Commodities</option>
            {crops.map((c) => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>

          <button
            onClick={handleExportCSV}
            className="px-4 py-2 rounded-xl bg-forest hover:bg-forest-dark text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => window.print()}
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
            title="Print Analytical Summary"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      {data?.kpis && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-xs font-semibold text-slate-500">Registered Farms</span>
            <p className="text-3xl font-black font-mono text-forest mt-1">{data.kpis.total_farmers}</p>
            <p className="text-[11px] text-emerald-600 font-medium mt-1">Verified agro producers</p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-xs font-semibold text-slate-500">Processing Factories</span>
            <p className="text-3xl font-black font-mono text-blue-900 mt-1">{data.kpis.total_factories}</p>
            <p className="text-[11px] text-blue-600 font-medium mt-1">Industrial buyers</p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-xs font-semibold text-slate-500">Active Listings & RFPs</span>
            <p className="text-3xl font-black font-mono text-slate-900 mt-1">{data.kpis.total_crop_listings + data.kpis.total_purchase_requests}</p>
            <p className="text-[11px] text-slate-500 font-medium mt-1">{data.kpis.successful_matches} high-compat matches</p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-xs font-semibold text-slate-500">GMV Escrow Traded</span>
            <p className="text-3xl font-black font-mono text-forest mt-1">${data.kpis.total_gmv_usd?.toLocaleString()}</p>
            <p className="text-[11px] text-emerald-600 font-medium mt-1">{data.kpis.total_volume_tons} Tons fulfilled</p>
          </div>
        </div>
      )}

      {/* Main Charts: Supply vs Demand & Monthly Production Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Supply vs Demand Comparison (7 Cols) */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Supply Volume vs Factory Demand Deficit</h3>
              <p className="text-xs text-slate-500">Aggregating actual farmer listings against industrial factory RFPs</p>
            </div>
            <span className="text-xs font-bold text-slate-400 font-mono">Tons</span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.supply_vs_demand || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="crop" tick={{ fontSize: 9 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 12 }} />
                <Legend />
                <Bar dataKey="supply_tons" fill="#249B62" radius={[6, 6, 0, 0]} name="Farmer Listed Supply (Tons)" />
                <Bar dataKey="demand_tons" fill="#1E3A8A" radius={[6, 6, 0, 0]} name="Factory Procurement Demand (Tons)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Traded GMV Trend (5 Cols) */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Monthly Traded Volume Growth</h3>
            <p className="text-xs text-slate-500">Escrow settlement throughput over time</p>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.monthly_trends || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Area type="monotone" dataKey="gmv_usd" stroke="#174D35" fill="#E8F3EA" name="GMV ($ Traded)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Regional Farm Hub Distribution */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-emerald-600" />
          <span>Regional Sourcing Hub Concentration</span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {data?.regional_distribution?.map((r: any) => (
            <div key={r.region} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-xs font-bold text-slate-900 block truncate">{r.region}</span>
              <span className="text-sm font-mono font-black text-forest mt-1 block">{r.active_farms} Active Producers</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
