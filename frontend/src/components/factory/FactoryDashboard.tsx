import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { FactoryRequest, Crop } from '../../types';
import { 
  Plus, Search, Factory as FactoryIcon, ShieldCheck, 
  MapPin, Clock, DollarSign, Package, CheckCircle2,
  ChevronRight, X, ExternalLink
} from 'lucide-react';

interface FactoryDashboardProps {
  onNavigateToMatching: () => void;
  onOpenOrderModal?: (orderId: number) => void;
}

export const FactoryDashboard: React.FC<FactoryDashboardProps> = ({ onNavigateToMatching }) => {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [stats, setStats] = useState<any>(null);
  const [requests, setRequests] = useState<FactoryRequest[]>([]);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // New Request Form
  const [cropId, setCropId] = useState<number>(1);
  const [title, setTitle] = useState('');
  const [requiredQty, setRequiredQty] = useState<number>(100);
  const [maxBudget, setMaxBudget] = useState<number>(340);
  const [minQuality, setMinQuality] = useState('Grade A');
  const [deliveryLocation, setDeliveryLocation] = useState('Sadat City Industrial Food Park');
  const [deliveryDays, setDeliveryDays] = useState<number>(14);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Search filter
  const [searchTerm, setSearchTerm] = useState('');

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [statsData, reqsData, cropsData, suppliersData] = await Promise.all([
        api.getFactoryStats(),
        api.getFactoryRequests(),
        api.getCrops(),
        api.browseSuppliers(),
      ]);
      setStats(statsData && !statsData.detail ? statsData : null);
      setRequests(Array.isArray(reqsData) ? reqsData : []);
      const safeCrops = Array.isArray(cropsData) ? cropsData : [];
      setCrops(safeCrops);
      setSuppliers(Array.isArray(suppliersData) ? suppliersData : []);
      if (safeCrops.length > 0 && !cropId) {
        setCropId(safeCrops[0].id);
      }
    } catch (err) {
      console.error('Error fetching factory data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user?.id]);

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const deadline = new Date();
      deadline.setDate(deadline.getDate() + Number(deliveryDays));

      await api.createFactoryRequest({
        crop_id: Number(cropId),
        title,
        required_quantity_tons: Number(requiredQty),
        max_budget_per_ton: Number(maxBudget),
        min_quality_grade: minQuality,
        delivery_deadline: deadline.toISOString(),
        delivery_location: deliveryLocation,
        notes
      });
      setShowAddModal(false);
      setTitle('');
      setNotes('');
      await fetchData();
    } catch (err) {
      alert('Failed to publish purchase request');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredSuppliers = suppliers.filter((s) =>
    s.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.crop_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.farmer_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in">
      
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 to-forest text-white p-6 rounded-3xl shadow-sm">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-300 text-xs font-bold mb-2">
            <FactoryIcon className="w-3.5 h-3.5" />
            <span>Industrial Processing & Sourcing Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {stats?.company_name || 'Nile Agro-Processing Industries'}
          </h1>
          <p className="text-xs text-slate-300 mt-1 flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            <span>{stats?.region || 'Sadat City Industrial Zone'}</span>
            <span>•</span>
            <span>{stats?.industry_type || 'Food & Agro Processing'}</span>
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-5 py-3 rounded-2xl bg-emerald-brand hover:bg-forest text-white font-bold text-xs shadow-lg transition flex items-center gap-2 self-start md:self-auto shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Create Purchase Request (RFP)</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Active RFPs</span>
            <FactoryIcon className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 font-mono">{stats?.total_requests ?? requests.length}</p>
          <p className="text-[11px] text-blue-600 font-medium mt-1">Open factory procurement</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Procurement Demand</span>
            <span className="text-xs font-mono font-bold text-slate-700">Tons</span>
          </div>
          <p className="text-2xl font-black text-slate-900 font-mono">{stats?.active_demand_tons ?? 100} T</p>
          <p className="text-[11px] text-slate-500 font-medium mt-1">Raw material quota</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Matched Suppliers</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 font-mono">{stats?.matched_suppliers ?? 12}</p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">Deterministic AI matches</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Procurement Spend</span>
            <DollarSign className="w-4 h-4 text-forest" />
          </div>
          <p className="text-2xl font-black text-slate-900 font-mono">${(stats?.total_spend_usd ?? 32000).toLocaleString()}</p>
          <p className="text-[11px] text-slate-500 font-medium mt-1">Escrow contract guarantee</p>
        </div>
      </div>

      {/* Main Grid: Factory RFPs & Available Suppliers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: My Purchase RFPs (6 Cols) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <FactoryIcon className="w-5 h-5 text-blue-600" />
              <span>Active Factory RFPs</span>
            </h2>
            <span className="text-xs text-slate-500 font-medium">{requests.length} Open Requests</span>
          </div>

          <div className="space-y-3">
            {requests.map((r) => (
              <div key={r.id} className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs hover:border-blue-300 transition space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-slate-900">{r.title}</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">Crop: <strong>{r.crop_name}</strong> • Min: <strong>{r.min_quality_grade}</strong></p>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-blue-50 text-blue-800 border border-blue-200">
                    {r.status}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs font-mono border-t border-slate-100 pt-2">
                  <span>Required: <strong>{r.required_quantity_tons} Tons</strong></span>
                  <span>Max Budget: <strong>${r.max_budget_per_ton} / T</strong></span>
                  <span className="text-emerald-700 font-bold">{r.matches_count || 1} AI Matches</span>
                </div>

                <button
                  onClick={onNavigateToMatching}
                  className="w-full py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition flex items-center justify-center gap-1.5"
                >
                  <span>View Matched Farmers & Prices</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Browse Available Farmers & Listings (6 Cols) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Search className="w-5 h-5 text-emerald-600" />
              <span>Browse Certified Producer Lots</span>
            </h2>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by crop, farmer name, or region..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div className="space-y-3 max-h-[500px] overflow-y-auto custom-scrollbar pr-1">
            {filteredSuppliers.map((s) => (
              <div key={s.id} className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:border-emerald-300 transition flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={s.image_url || 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=150&q=80'}
                    alt={s.title}
                    className="w-12 h-12 rounded-xl object-cover ring-1 ring-slate-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{s.title}</p>
                    <p className="text-[11px] text-slate-500 truncate">{s.farmer_name} • ⭐ {s.farmer_rating}</p>
                    <p className="text-xs font-mono font-bold text-forest mt-0.5">{s.quantity_tons}T @ ${s.price_per_ton}/T</p>
                  </div>
                </div>

                <button
                  onClick={onNavigateToMatching}
                  className="px-3 py-1.5 rounded-xl bg-agrigreen-100 hover:bg-agrigreen-200 text-forest text-xs font-bold transition shrink-0"
                >
                  Match RFP
                </button>
              </div>
            ))}
          </div>

        </div>

      </div>

      {/* Create Purchase Request Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 relative">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 mb-1">Create Purchase Request (RFP)</h3>
            <p className="text-xs text-slate-500 mb-4">Broadcast your procurement specifications to verified growers.</p>

            <form onSubmit={handleCreateRequest} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Raw Material Crop</label>
                <select
                  value={cropId}
                  onChange={(e) => setCropId(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500"
                >
                  {crops.map((c) => (
                    <option key={c.id} value={c.id}>{c.name} ({c.name_ar})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Procurement Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 100 Tons Valencia Oranges for Juice Line"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Required Quantity (Tons)</label>
                  <input
                    type="number"
                    min="1"
                    value={requiredQty}
                    onChange={(e) => setRequiredQty(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Max Budget Per Ton ($)</label>
                  <input
                    type="number"
                    min="1"
                    value={maxBudget}
                    onChange={(e) => setMaxBudget(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Minimum Quality Grade</label>
                  <select
                    value={minQuality}
                    onChange={(e) => setMinQuality(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  >
                    <option value="Premium">Premium</option>
                    <option value="Grade A">Grade A</option>
                    <option value="Grade B">Grade B</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Delivery Lead Time (Days)</label>
                  <input
                    type="number"
                    min="1"
                    value={deliveryDays}
                    onChange={(e) => setDeliveryDays(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Intake Factory Location</label>
                <input
                  type="text"
                  value={deliveryLocation}
                  onChange={(e) => setDeliveryLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Procurement Notes / Quality Specs</label>
                <textarea
                  rows={2}
                  placeholder="Requires Brix 11.2+, GlobalGAP certified batch..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-forest hover:bg-forest-dark text-white font-bold text-xs transition"
              >
                {submitting ? 'Publishing RFP...' : 'Broadcast RFP & Find Matches'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
