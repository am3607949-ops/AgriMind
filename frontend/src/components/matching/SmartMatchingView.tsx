import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { Match } from '../../types';
import { 
  GitMerge, RefreshCw, Sparkles, CheckCircle2, MapPin, 
  DollarSign, ShieldCheck, ChevronRight, ArrowUpDown, Truck, 
  HelpCircle, Check
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface SmartMatchingViewProps {
  onOrderCreated?: (orderId: number) => void;
}

export const SmartMatchingView: React.FC<SmartMatchingViewProps> = ({ onOrderCreated }) => {
  const { t } = useLanguage();
  const { user } = useAuth();

  const [matches, setMatches] = useState<Match[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [orderModalMatch, setOrderModalMatch] = useState<Match | null>(null);
  const [agreedPrice, setAgreedPrice] = useState<number>(0);
  const [agreedQty, setAgreedQty] = useState<number>(0);
  const [isOrdering, setIsOrdering] = useState(false);
  const [orderSuccessMsg, setOrderSuccessMsg] = useState('');

  const fetchMatches = async () => {
    try {
      setIsLoading(true);
      const data = await api.getMatchingMatrix();
      setMatches(data);
      if (data.length > 0 && !selectedMatch) {
        setSelectedMatch(data[0]);
      }
    } catch (err) {
      console.error('Failed to load matching matrix:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  const handleRecalculate = async () => {
    setIsRecalculating(true);
    try {
      await api.recalculateMatches();
      await fetchMatches();
    } catch (err) {
      alert('Recalculation error');
    } finally {
      setIsRecalculating(false);
    }
  };

  const handleOpenOrderModal = (m: Match) => {
    setOrderModalMatch(m);
    setAgreedPrice(m.farmer?.offered_price || 320);
    setAgreedQty(Math.min(m.farmer?.offered_quantity || 100, m.factory?.required_quantity || 100));
  };

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderModalMatch) return;
    setIsOrdering(true);

    try {
      const res = await api.createOrder({
        match_id: orderModalMatch.match_id,
        farmer_id: orderModalMatch.farmer?.id || 1,
        factory_id: orderModalMatch.factory?.id || 1,
        agreed_quantity_tons: Number(agreedQty),
        agreed_price_per_ton: Number(agreedPrice)
      });

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      setOrderSuccessMsg(`Order ${res.tracking_code} generated successfully! $${res.total_amount.toLocaleString()} locked in Escrow.`);
      setTimeout(() => {
        setOrderModalMatch(null);
        setOrderSuccessMsg('');
        fetchMatches();
        if (onOrderCreated) onOrderCreated(res.order_id);
      }, 2200);

    } catch (err) {
      alert('Order creation failed');
    } finally {
      setIsOrdering(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-agrigreen-100 text-forest text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>Deterministic Multi-Factor AI Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            AI Smart Matching Engine
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Computes a verified 0-100 compatibility score evaluating Haversine geographic distance, quality standards, budget delta, quantity fulfillment, and seasonal harvest lead time.
          </p>
        </div>

        <button
          onClick={handleRecalculate}
          disabled={isRecalculating}
          className="px-5 py-2.5 rounded-xl border border-slate-300 hover:border-emerald-500 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs shadow-xs transition flex items-center gap-2 self-start md:self-auto shrink-0 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-emerald-600 ${isRecalculating ? 'animate-spin' : ''}`} />
          <span>{isRecalculating ? 'Recalculating Matrix...' : 'Recalculate AI Scores'}</span>
        </button>
      </div>

      {/* Main Matching Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: List of Matched Pairs (5 Cols) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Ranked Compatibility Pairs
            </span>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
              {matches.length} Matches
            </span>
          </div>

          <div className="space-y-3 max-h-[650px] overflow-y-auto custom-scrollbar pr-1">
            {matches.map((m) => {
              const isSelected = selectedMatch?.match_id === m.match_id;
              return (
                <div
                  key={m.match_id}
                  onClick={() => setSelectedMatch(m)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-br from-agrigreen-50 to-white border-2 border-emerald-500 shadow-md'
                      : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-900">{m.crop_name}</span>
                    <span className={`text-xs font-extrabold font-mono px-2.5 py-0.5 rounded-full ${
                      m.overall_score >= 85 ? 'bg-emerald-100 text-emerald-800' :
                      m.overall_score >= 70 ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {m.overall_score}% Match
                    </span>
                  </div>

                  <div className="space-y-1 text-xs">
                    <div className="flex items-center justify-between text-slate-700">
                      <span className="truncate">🌾 {m.farmer?.farm_name}</span>
                      <span className="font-mono font-bold text-slate-900">${m.farmer?.offered_price}/T</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-500 text-[11px]">
                      <span className="truncate">🏭 {m.factory?.company_name}</span>
                      <span>Target: ${m.factory?.target_budget}/T</span>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                    <span>📍 {m.scores?.distance_km} km transit</span>
                    <span className="text-emerald-700 font-bold capitalize">{m.status}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Deep Explainability & Side-by-Side Comparison (7 Cols) */}
        <div className="lg:col-span-7">
          {selectedMatch ? (
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
              
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-extrabold text-slate-900">{selectedMatch.crop_name}</h2>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-forest text-white font-mono font-bold">
                      {selectedMatch.overall_score}% Compatibility
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">Calculated using 6 multi-attribute agronomic & logistics factors</p>
                </div>

                <button
                  onClick={() => handleOpenOrderModal(selectedMatch)}
                  className="px-5 py-2.5 rounded-xl bg-forest hover:bg-forest-dark text-white font-bold text-xs shadow-md transition flex items-center gap-2 shrink-0"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-300" />
                  <span>Lock Escrow Order</span>
                </button>
              </div>

              {/* Side-by-Side Comparison Matrix */}
              <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                
                {/* Farmer Side */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-forest">
                    <span>🌾 Producer Lot Specification</span>
                  </div>
                  <p className="text-xs font-bold text-slate-900">{selectedMatch.farmer?.farm_name}</p>
                  <div className="text-xs space-y-1 font-mono text-slate-600">
                    <div>Volume: <strong>{selectedMatch.farmer?.offered_quantity} Tons</strong></div>
                    <div>Price: <strong>${selectedMatch.farmer?.offered_price} / Ton</strong></div>
                    <div>Grade: <strong>{selectedMatch.farmer?.quality_grade}</strong></div>
                    <div className="text-[11px] truncate text-slate-500">📍 {selectedMatch.farmer?.location}</div>
                  </div>
                </div>

                {/* Factory Side */}
                <div className="space-y-2 border-l border-slate-200 pl-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-blue-800">
                    <span>🏭 Factory Procurement RFP</span>
                  </div>
                  <p className="text-xs font-bold text-slate-900">{selectedMatch.factory?.company_name}</p>
                  <div className="text-xs space-y-1 font-mono text-slate-600">
                    <div>Demand: <strong>{selectedMatch.factory?.required_quantity} Tons</strong></div>
                    <div>Max Budget: <strong>${selectedMatch.factory?.target_budget} / Ton</strong></div>
                    <div>Min Grade: <strong>{selectedMatch.factory?.min_quality}</strong></div>
                    <div className="text-[11px] truncate text-slate-500">📍 {selectedMatch.factory?.location}</div>
                  </div>
                </div>

              </div>

              {/* Score Breakdown Radar/Progress Bars */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  Documented Weight Breakdown
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[11px] text-slate-500 font-medium">Price Savings (25%)</span>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm font-black font-mono text-slate-900">{selectedMatch.scores?.price}%</span>
                      <span className="text-[10px] text-emerald-600 font-bold">Within Budget</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[11px] text-slate-500 font-medium">Quantity Coverage (22%)</span>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm font-black font-mono text-slate-900">{selectedMatch.scores?.quantity}%</span>
                      <span className="text-[10px] text-emerald-600 font-bold">High Fill Rate</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[11px] text-slate-500 font-medium">Quality Match (20%)</span>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm font-black font-mono text-slate-900">{selectedMatch.scores?.quality}%</span>
                      <span className="text-[10px] text-emerald-600 font-bold">Certified Grade</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[11px] text-slate-500 font-medium">Logistics Distance (18%)</span>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm font-black font-mono text-slate-900">{selectedMatch.scores?.distance}%</span>
                      <span className="text-[10px] text-blue-600 font-bold">{selectedMatch.scores?.distance_km} km</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[11px] text-slate-500 font-medium">Harvest Window (15%)</span>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm font-black font-mono text-slate-900">{selectedMatch.scores?.date}%</span>
                      <span className="text-[10px] text-emerald-600 font-bold">Optimal Lead</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[11px] text-slate-500 font-medium">Crop Gatekeeper</span>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm font-black font-mono text-slate-900">100%</span>
                      <span className="text-[10px] text-emerald-600 font-bold">Exact Match</span>
                    </div>
                  </div>

                </div>
              </div>

              {/* Explainable AI Reasons Bullet Points */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Recommendation Factors
                </h3>
                <div className="space-y-2">
                  {selectedMatch.reasons.map((r, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-agrigreen-50/60 border border-agrigreen-100 text-xs text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{r}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          ) : (
            <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 text-slate-400 text-xs">
              Select a compatibility pair to view mathematical explainability breakdown.
            </div>
          )}
        </div>

      </div>

      {/* Lock Escrow Order Modal */}
      {orderModalMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 relative">
            <h3 className="text-lg font-bold text-slate-900 mb-1">Create Escrow Guaranteed Order</h3>
            <p className="text-xs text-slate-500 mb-4">
              Lock contract between {orderModalMatch.farmer?.farm_name} and {orderModalMatch.factory?.company_name}.
            </p>

            {orderSuccessMsg ? (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold text-center">
                {orderSuccessMsg}
              </div>
            ) : (
              <form onSubmit={handleConfirmOrder} className="space-y-3.5">
                <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
                  <div className="flex justify-between text-slate-600">
                    <span>Commodity:</span>
                    <strong className="text-slate-900">{orderModalMatch.crop_name}</strong>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>AI Compatibility:</span>
                    <strong className="text-forest">{orderModalMatch.overall_score}%</strong>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Agreed Quantity (Tons)</label>
                  <input
                    type="number"
                    min="1"
                    value={agreedQty}
                    onChange={(e) => setAgreedQty(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Agreed Price Per Ton ($)</label>
                  <input
                    type="number"
                    min="1"
                    value={agreedPrice}
                    onChange={(e) => setAgreedPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                  />
                </div>

                <div className="p-3 bg-agrigreen-50 rounded-xl flex items-center justify-between text-xs font-bold text-forest">
                  <span>Total Escrow Commitment:</span>
                  <span className="text-base font-mono font-black">${(agreedQty * agreedPrice).toLocaleString()}</span>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setOrderModalMatch(null)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isOrdering}
                    className="flex-1 py-2.5 rounded-xl bg-forest hover:bg-forest-dark text-white text-xs font-bold shadow-md transition disabled:opacity-50"
                  >
                    {isOrdering ? 'Generating Contract...' : 'Confirm & Lock Escrow'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
