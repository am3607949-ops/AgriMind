import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { CropListing, Crop, Match } from '../../types';
import { 
  Plus, Trash2, Edit3, CheckCircle, Clock, MapPin, 
  Sparkles, TrendingUp, DollarSign, Package, AlertCircle, Droplets,
  ExternalLink, ChevronRight, X
} from 'lucide-react';

export const FarmerDashboard: React.FC<{ onNavigateToMatching: () => void }> = ({ onNavigateToMatching }) => {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [stats, setStats] = useState<any>(null);
  const [listings, setListings] = useState<CropListing[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  // New listing form state
  const [cropId, setCropId] = useState<number>(1);
  const [title, setTitle] = useState('');
  const [variety, setVariety] = useState('Standard High-Yield');
  const [quantityTons, setQuantityTons] = useState<number>(50);
  const [minOrderTons, setMinOrderTons] = useState<number>(5);
  const [pricePerTon, setPricePerTon] = useState<number>(340);
  const [qualityGrade, setQualityGrade] = useState('Grade A');
  const [location, setLocation] = useState('Beheira Governorate, Nile Delta');
  const [imageUrl, setImageUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [statsData, listingsData, matchesData, cropsData] = await Promise.all([
        api.getFarmerStats(),
        api.getFarmerListings(),
        api.getFarmerMatchingRequests(),
        api.getCrops(),
      ]);
      setStats(statsData && !statsData.detail ? statsData : null);
      setListings(Array.isArray(listingsData) ? listingsData : []);
      setMatches(Array.isArray(matchesData) ? matchesData : []);
      const safeCrops = Array.isArray(cropsData) ? cropsData : [];
      setCrops(safeCrops);
      if (safeCrops.length > 0 && !cropId) {
        setCropId(safeCrops[0].id);
      }
    } catch (err) {
      console.error('Error fetching farmer dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user?.id]);

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.createCropListing({
        crop_id: Number(cropId),
        title,
        variety,
        quantity_tons: Number(quantityTons),
        min_order_tons: Number(minOrderTons),
        price_per_ton: Number(pricePerTon),
        quality_grade: qualityGrade,
        location,
        image_url: imageUrl || 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=800&q=80',
        notes
      });
      setShowAddModal(false);
      // Reset
      setTitle('');
      setNotes('');
      await fetchData();
    } catch (err) {
      alert('Failed to publish crop listing');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteListing = async (id: number) => {
    if (confirm('Are you sure you want to delete this crop listing?')) {
      await api.deleteCropListing(id);
      fetchData();
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in">
      
      {/* Top Banner / Welcome */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-forest to-forest-light text-white p-6 rounded-3xl shadow-sm">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-200 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Verified Agricultural Producer Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {stats?.farm_name || 'Delta Harvest Modern Farms'}
          </h1>
          <p className="text-xs text-emerald-100/90 mt-1 flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-emerald-300" />
            <span>{stats?.region || 'Beheira, Nile Delta'}</span>
            <span>•</span>
            <span>Certifications: {stats?.certifications || 'GlobalGAP, ISO 22000'}</span>
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-5 py-3 rounded-2xl bg-emerald-brand hover:bg-emerald-glow text-white font-bold text-xs shadow-lg transition flex items-center gap-2 self-start md:self-auto shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Publish New Crop Listing</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Active Listings</span>
            <Package className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 font-mono">{stats?.total_listings ?? listings.length}</p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">Available for factory RFP</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Listed Volume</span>
            <span className="text-xs font-mono font-bold text-emerald-700">Tons</span>
          </div>
          <p className="text-2xl font-black text-slate-900 font-mono">{stats?.active_volume_tons ?? 120} T</p>
          <p className="text-[11px] text-slate-500 font-medium mt-1">Ready for chilled dispatch</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">AI Factory Matches</span>
            <Sparkles className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-black text-slate-900 font-mono">{matches.length}</p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">High compatibility</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Escrow Traded</span>
            <DollarSign className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 font-mono">${(stats?.total_revenue ?? 32000).toLocaleString()}</p>
          <p className="text-[11px] text-slate-500 font-medium mt-1">Completed & in transit</p>
        </div>
      </div>

      {/* Main Grid: Crop Inventory & AI Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: My Crop Listings (8 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Package className="w-5 h-5 text-emerald-600" />
              <span>Current Harvest Inventory</span>
            </h2>
            <span className="text-xs text-slate-500 font-medium">{listings.length} Available Listings</span>
          </div>

          <div className="space-y-3">
            {listings.map((l) => (
              <div key={l.id} className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs hover:border-emerald-300 transition flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={l.image_url || 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=200&q=80'}
                    alt={l.title}
                    className="w-16 h-16 rounded-xl object-cover ring-1 ring-slate-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 truncate">{l.title}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-agrigreen-100 text-forest border border-agrigreen-200 shrink-0">
                        {l.quality_grade}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">{l.variety} • {l.location}</p>
                    <div className="flex items-center gap-3 mt-1.5 text-xs font-mono">
                      <span className="font-bold text-forest">{l.quantity_tons} Tons</span>
                      <span className="text-slate-300">|</span>
                      <span className="font-bold text-slate-800">${l.price_per_ton} / Ton</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <span className="text-[11px] px-2 py-0.5 bg-emerald-50 text-emerald-700 font-semibold rounded-md border border-emerald-200">
                    Active Listing
                  </span>
                  <button
                    onClick={() => handleDeleteListing(l.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                    title="Delete listing"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: AI Factory Matches & Irrigation Tips (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* AI Matching Widget */}
          <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>AI Recommended Factory RFPs</span>
              </h3>
              <button
                onClick={onNavigateToMatching}
                className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1"
              >
                <span>Full Matrix</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Industrial plants actively seeking raw produce compatible with your listed inventory:
            </p>

            <div className="space-y-3">
              {matches.slice(0, 3).map((m) => (
                <div key={m.match_id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-emerald-300 transition">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">{m.factory_name}</span>
                    <span className="text-xs font-mono font-extrabold text-forest bg-agrigreen-100 px-2 py-0.5 rounded-full">
                      {m.overall_score}% Match
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1">{m.request_title}</p>
                  
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-200/60 pt-2">
                    <span>Demand: <strong>{m.required_quantity_tons} T</strong></span>
                    <span>Max Budget: <strong>${m.max_budget_per_ton}/T</strong></span>
                    <span>Distance: <strong>{m.breakdown?.distance_km} km</strong></span>
                  </div>

                  <div className="mt-2.5">
                    <button
                      onClick={onNavigateToMatching}
                      className="w-full py-1.5 rounded-lg bg-forest hover:bg-forest-dark text-white text-xs font-bold transition flex items-center justify-center gap-1.5"
                    >
                      <span>Review Offer & Terms</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Smart Irrigation Tip */}
          <div className="p-5 rounded-3xl bg-gradient-to-br from-emerald-50 to-agrigreen-100 border border-emerald-200 shadow-xs">
            <div className="flex items-center gap-2 text-forest font-bold text-xs mb-2">
              <Droplets className="w-4 h-4 text-emerald-600" />
              <span>Smart Irrigation Advisory (FAO-56)</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              Clay-Loam soil moisture currently at <strong>58%</strong>. Recommended early morning irrigation at <strong>05:30 AM</strong> to prevent 18% evaporation loss in 28°C ambient conditions.
            </p>
          </div>

        </div>

      </div>

      {/* Add Crop Listing Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 relative">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 mb-1">Publish New Crop Listing</h3>
            <p className="text-xs text-slate-500 mb-4">List your harvest to trigger automated AI factory matching.</p>

            <form onSubmit={handleCreateListing} className="space-y-3.5">
              
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Select Crop Type</label>
                <select
                  value={cropId}
                  onChange={(e) => setCropId(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500"
                >
                  {crops.map((c) => (
                    <option key={c.id} value={c.id}>{c.name} ({c.name_ar}) - ${c.avg_market_price}/T avg</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Listing Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Valencia Export Oranges - 120 Tons"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Variety</label>
                  <input
                    type="text"
                    value={variety}
                    onChange={(e) => setVariety(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Quality Grade</label>
                  <select
                    value={qualityGrade}
                    onChange={(e) => setQualityGrade(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  >
                    <option value="Premium">Premium</option>
                    <option value="Grade A">Grade A</option>
                    <option value="Grade B">Grade B</option>
                    <option value="Grade C">Grade C</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Available Quantity (Tons)</label>
                  <input
                    type="number"
                    min="1"
                    value={quantityTons}
                    onChange={(e) => setQuantityTons(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Price Per Ton ($)</label>
                  <input
                    type="number"
                    min="1"
                    value={pricePerTon}
                    onChange={(e) => setPricePerTon(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Farm Location / Governorate</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Crop Image URL (Optional)</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Notes / Certifications</label>
                <textarea
                  rows={2}
                  placeholder="GlobalGAP certified, harvested at peak Brix 12..."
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
                {submitting ? 'Publishing...' : 'Publish & Run AI Matching'}
              </button>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
