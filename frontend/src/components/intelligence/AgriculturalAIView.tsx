import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { 
  TrendingUp, Calculator, Factory, Award, Droplets, 
  Globe2, Sparkles, AlertCircle, ArrowUpRight, ArrowDownRight,
  CheckCircle2, RefreshCw
} from 'lucide-react';
import { 
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, 
  Tooltip, CartesianGrid, Legend, AreaChart, Area, BarChart, Bar 
} from 'recharts';

export const AgriculturalAIView: React.FC = () => {
  const { t } = useLanguage();

  const [activeTab, setActiveTab] = useState<'price' | 'production' | 'demand' | 'supplier' | 'irrigation' | 'market'>('price');

  // 1. Price Prediction State
  const [selectedCrop, setSelectedCrop] = useState('Durum Wheat');
  const [priceScenario, setPriceScenario] = useState('baseline');
  const [priceData, setPriceData] = useState<any>(null);
  const [isPriceLoading, setIsPriceLoading] = useState(false);

  // 2. Production Forecasting State
  const [prodCrop, setProdCrop] = useState('Durum Wheat');
  const [prodHectares, setProdHectares] = useState(50);
  const [prodIrrigation, setProdIrrigation] = useState('Drip Irrigation');
  const [prodFertilizer, setProdFertilizer] = useState('medium');
  const [productionResult, setProductionResult] = useState<any>(null);

  // 3. Demand Forecasting State
  const [demandCrop, setDemandCrop] = useState('Durum Wheat');
  const [demandData, setDemandData] = useState<any>(null);

  // 4. Supplier Evaluation State
  const [suppQuality, setSuppQuality] = useState(94);
  const [suppTimeliness, setSuppTimeliness] = useState(92);
  const [suppContract, setSuppContract] = useState(95);
  const [suppCert, setSuppCert] = useState('GlobalGAP & ISO 22000');
  const [suppESG, setSuppESG] = useState(88);
  const [supplierScorecard, setSupplierScorecard] = useState<any>(null);

  // 5. Smart Irrigation State
  const [irrigCrop, setIrrigCrop] = useState('Valencia Oranges');
  const [irrigSoil, setIrrigSoil] = useState('Clay-Loam');
  const [irrigMoisture, setIrrigMoisture] = useState(48);
  const [irrigTemp, setIrrigTemp] = useState(29);
  const [irrigHumidity, setIrrigHumidity] = useState(42);
  const [irrigSize, setIrrigSize] = useState(25);
  const [irrigationResult, setIrrigationResult] = useState<any>(null);

  // 6. Market Intelligence State
  const [marketIntel, setMarketIntel] = useState<any>(null);

  // Load Price Prediction
  const fetchPricePrediction = async () => {
    setIsPriceLoading(true);
    try {
      const res = await api.predictCropPrice({
        crop_name: selectedCrop,
        forecast_months: 6,
        market_scenario: priceScenario
      });
      setPriceData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setIsPriceLoading(false);
    }
  };

  useEffect(() => {
    fetchPricePrediction();
  }, [selectedCrop, priceScenario]);

  // Load Production Forecast
  const handleCalcProduction = async () => {
    try {
      const res = await api.forecastProduction({
        crop_name: prodCrop,
        hectares: prodHectares,
        region: 'Beheira, Nile Delta',
        irrigation_system: prodIrrigation,
        fertilizer_intensity: prodFertilizer,
        rainfall_factor: 1.0
      });
      setProductionResult(res);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    handleCalcProduction();
  }, [prodCrop, prodHectares, prodIrrigation, prodFertilizer]);

  // Load Demand Forecast
  useEffect(() => {
    api.getDemandForecast(demandCrop).then(setDemandData);
  }, [demandCrop]);

  // Load Supplier Evaluation
  const handleCalcSupplier = async () => {
    try {
      const res = await api.evaluateSupplier({
        quality_score: suppQuality,
        delivery_timeliness_pct: suppTimeliness,
        contract_adherence_pct: suppContract,
        certification_level: suppCert,
        esg_compliance_pct: suppESG
      });
      setSupplierScorecard(res);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    handleCalcSupplier();
  }, [suppQuality, suppTimeliness, suppContract, suppCert, suppESG]);

  // Load Irrigation
  const handleCalcIrrigation = async () => {
    try {
      const res = await api.calculateSmartIrrigation({
        crop_name: irrigCrop,
        soil_type: irrigSoil,
        soil_moisture_pct: irrigMoisture,
        temp_celsius: irrigTemp,
        humidity_pct: irrigHumidity,
        field_size_hectares: irrigSize,
        days_since_last_rain: 4
      });
      setIrrigationResult(res);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    handleCalcIrrigation();
  }, [irrigCrop, irrigSoil, irrigMoisture, irrigTemp, irrigHumidity, irrigSize]);

  // Load Market Intelligence
  useEffect(() => {
    api.getMarketIntelligence().then(setMarketIntel);
  }, []);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-forest via-slate-900 to-forest-dark text-white p-6 rounded-3xl shadow-sm">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-300 text-xs font-bold mb-2">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          <span>Machine Learning & Agronomic Intelligence Suite</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Agricultural AI Intelligence
        </h1>
        <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
          Predictive algorithms powered by Scikit-Learn polynomial regression, evapotranspiration FAO-56 irrigation models, and seasonal industrial manufacturing demand curves.
        </p>
      </div>

      {/* Sub-Tabs */}
      <div className="flex gap-2 border-b border-slate-200 pb-2 overflow-x-auto custom-scrollbar">
        {[
          { id: 'price', label: '1. Crop Price Forecasting', icon: TrendingUp },
          { id: 'production', label: '2. Production Estimator', icon: Calculator },
          { id: 'demand', label: '3. Factory Demand', icon: Factory },
          { id: 'supplier', label: '4. Supplier Scorecard', icon: Award },
          { id: 'irrigation', label: '5. Smart Irrigation', icon: Droplets },
          { id: 'market', label: '6. Market Intelligence', icon: Globe2 },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
                isActive ? 'bg-forest text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: CROP PRICE PREDICTION */}
      {activeTab === 'price' && (
        <div className="space-y-6">
          
          {/* Controls Bar */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Select Crop</label>
                <select
                  value={selectedCrop}
                  onChange={(e) => setSelectedCrop(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-800"
                >
                  <option value="Durum Wheat">Durum Wheat</option>
                  <option value="Egyptian Cotton">Egyptian Cotton</option>
                  <option value="Valencia Oranges">Valencia Oranges</option>
                  <option value="Sugar Beet">Sugar Beet</option>
                  <option value="Golden Potatoes">Golden Potatoes</option>
                  <option value="Processing Tomatoes">Processing Tomatoes</option>
                  <option value="Extra Virgin Olives">Extra Virgin Olives</option>
                  <option value="Yellow Corn">Yellow Corn</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Macro Scenario</label>
                <select
                  value={priceScenario}
                  onChange={(e) => setPriceScenario(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-800"
                >
                  <option value="baseline">Baseline Equilibrium</option>
                  <option value="high_inflation">Input Inflation (+8%)</option>
                  <option value="drought">Regional Drought / Deficit (+14%)</option>
                </select>
              </div>
            </div>

            {priceData && (
              <div className="flex items-center gap-6">
                <div>
                  <span className="text-[10px] text-slate-500 font-semibold block">Current Spot Price</span>
                  <span className="text-xl font-black font-mono text-slate-900">${priceData.current_price}/T</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-semibold block">6-Month Projection</span>
                  <span className="text-xl font-black font-mono text-forest">${priceData.forecast_price_6m}/T</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-semibold block">Projected Change</span>
                  <span className={`text-sm font-extrabold flex items-center gap-0.5 ${
                    priceData.expected_change_pct >= 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}>
                    {priceData.expected_change_pct >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                    {priceData.expected_change_pct > 0 ? `+${priceData.expected_change_pct}%` : `${priceData.expected_change_pct}%`}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Chart with Historical + Forecast Bands */}
          {priceData && (
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Historical & 6-Month Forward Price Curve</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Model: {priceData.model_type} (R² = {priceData.r2_score}, Standard Error = ±${priceData.standard_error})</p>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-agrigreen-100 text-forest border border-agrigreen-200">
                  Trend: {priceData.trend}
                </span>
              </div>

              <div className="h-80 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={priceData.chart_data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                    <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10 }} />
                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 12 }} />
                    <Legend />
                    <Line type="monotone" dataKey="historical_price" stroke="#174D35" strokeWidth={3} name="Historical Actual ($)" dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="forecast_price" stroke="#249B62" strokeWidth={3} strokeDasharray="5 5" name="AI Projected Forecast ($)" />
                    <Line type="monotone" dataKey="upper_bound" stroke="#94A3B8" strokeWidth={1} strokeDasharray="2 2" name="Upper Confidence Band (+1σ)" />
                    <Line type="monotone" dataKey="lower_bound" stroke="#CBD5E1" strokeWidth={1} strokeDasharray="2 2" name="Lower Confidence Band (-1σ)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Price Drivers */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5">
                <h4 className="text-xs font-bold text-slate-800">Primary Price Drivers & Model Assumptions:</h4>
                {priceData.drivers?.map((d: string, i: number) => (
                  <p key={i} className="text-xs text-slate-600 flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{d}</span>
                  </p>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

      {/* TAB 2: PRODUCTION FORECASTING */}
      {activeTab === 'production' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Input Parameters (5 Cols) */}
          <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Yield & Production Calculator</h3>
            <p className="text-xs text-slate-500">Estimates harvest tonnage based on acreage, irrigation, and agronomic yield curves.</p>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Target Crop</label>
                <select
                  value={prodCrop}
                  onChange={(e) => setProdCrop(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                >
                  <option value="Durum Wheat">Durum Wheat</option>
                  <option value="Egyptian Cotton">Egyptian Cotton</option>
                  <option value="Valencia Oranges">Valencia Oranges</option>
                  <option value="Sugar Beet">Sugar Beet</option>
                  <option value="Golden Potatoes">Golden Potatoes</option>
                  <option value="Processing Tomatoes">Processing Tomatoes</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Planted Area (Hectares)</label>
                <input
                  type="number"
                  min="1"
                  value={prodHectares}
                  onChange={(e) => setProdHectares(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Irrigation System</label>
                <select
                  value={prodIrrigation}
                  onChange={(e) => setProdIrrigation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                >
                  <option value="Drip Irrigation">Drip Irrigation (+15% efficiency)</option>
                  <option value="Pivot Sprinkler">Pivot Sprinkler (+5% efficiency)</option>
                  <option value="Sub-surface Drip">Sub-surface Drip (+20% efficiency)</option>
                  <option value="Flood / Surface">Flood / Surface (-15% efficiency)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Fertilizer Intensity</label>
                <div className="grid grid-cols-3 gap-2">
                  {['low', 'medium', 'high'].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setProdFertilizer(lvl)}
                      className={`py-2 rounded-xl text-xs font-bold capitalize transition border ${
                        prodFertilizer === lvl ? 'border-emerald-600 bg-emerald-50 text-emerald-800' : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Results (7 Cols) */}
          <div className="lg:col-span-7">
            {productionResult && (
              <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">{productionResult.crop_name} Yield Estimate</h3>
                    <p className="text-xs text-slate-500">{productionResult.hectares} Ha • {productionResult.irrigation_system}</p>
                  </div>
                  <span className="text-xs font-mono font-bold px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full">
                    {productionResult.confidence_level}% Confidence
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <span className="text-[11px] text-slate-500 font-medium">Estimated Yield</span>
                    <p className="text-xl font-black font-mono text-slate-900 mt-1">{productionResult.adjusted_yield_per_ha} T/Ha</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-agrigreen-50 border border-agrigreen-100">
                    <span className="text-[11px] text-forest font-medium">Total Production</span>
                    <p className="text-xl font-black font-mono text-forest mt-1">{productionResult.total_production_tons} Tons</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100">
                    <span className="text-[11px] text-blue-700 font-medium">Gross Revenue</span>
                    <p className="text-xl font-black font-mono text-blue-900 mt-1">${productionResult.estimated_revenue_usd.toLocaleString()}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-800">Agronomic Recommendations:</h4>
                  {productionResult.recommendations?.map((r: string, idx: number) => (
                    <div key={idx} className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 text-xs text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{r}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB 3: FACTORY DEMAND FORECASTING */}
      {activeTab === 'demand' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between p-4 rounded-2xl bg-white border border-slate-200">
            <span className="text-xs font-bold text-slate-800">Select Commodity for Industrial Demand Projection:</span>
            <select
              value={demandCrop}
              onChange={(e) => setDemandCrop(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold"
            >
              <option value="Durum Wheat">Durum Wheat (Milling)</option>
              <option value="Egyptian Cotton">Egyptian Cotton (Spinning)</option>
              <option value="Valencia Oranges">Valencia Oranges (Juice)</option>
              <option value="Sugar Beet">Sugar Beet (Refining)</option>
              <option value="Golden Potatoes">Golden Potatoes (Chips)</option>
              <option value="Processing Tomatoes">Processing Tomatoes (Paste)</option>
            </select>
          </div>

          {demandData && (
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">{demandCrop} Quarterly Industrial Demand</h3>
                  <p className="text-xs text-slate-500">Annual Projected Demand: <strong>{demandData.annual_projected_demand_tons?.toLocaleString()} Tons</strong> • Peak: <strong>{demandData.peak_quarter}</strong></p>
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={demandData.demand_trend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="quarter" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="demand_tons" fill="#174D35" radius={[8, 8, 0, 0]} name="Projected Factory Demand (Tons)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: SUPPLIER EVALUATION SCORECARD */}
      {activeTab === 'supplier' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Sliders (6 Cols) */}
          <div className="lg:col-span-6 p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Supplier Performance Attributes</h3>
            <p className="text-xs text-slate-500">Multi-attribute scoring calibrated to enterprise procurement SLAs.</p>

            <div className="space-y-4 text-xs">
              <div>
                <div className="flex justify-between font-bold mb-1">
                  <span>Quality Consistency (30%)</span>
                  <span className="font-mono text-forest">{suppQuality}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={suppQuality}
                  onChange={(e) => setSuppQuality(Number(e.target.value))}
                  className="w-full accent-forest"
                />
              </div>

              <div>
                <div className="flex justify-between font-bold mb-1">
                  <span>On-Time Delivery Rate (25%)</span>
                  <span className="font-mono text-forest">{suppTimeliness}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={suppTimeliness}
                  onChange={(e) => setSuppTimeliness(Number(e.target.value))}
                  className="w-full accent-forest"
                />
              </div>

              <div>
                <div className="flex justify-between font-bold mb-1">
                  <span>Contract & Quantity Adherence (20%)</span>
                  <span className="font-mono text-forest">{suppContract}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={suppContract}
                  onChange={(e) => setSuppContract(Number(e.target.value))}
                  className="w-full accent-forest"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Certification Tier (15%)</label>
                <select
                  value={suppCert}
                  onChange={(e) => setSuppCert(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                >
                  <option value="GlobalGAP & ISO 22000">GlobalGAP & ISO 22000 (Tier 1)</option>
                  <option value="GlobalGAP">GlobalGAP Standard</option>
                  <option value="Organic Certified">Organic Certified EU/NOP</option>
                  <option value="Local Standard">Local National Standard</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between font-bold mb-1">
                  <span>ESG & Water Stewardship (10%)</span>
                  <span className="font-mono text-forest">{suppESG}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={suppESG}
                  onChange={(e) => setSuppESG(Number(e.target.value))}
                  className="w-full accent-forest"
                />
              </div>
            </div>
          </div>

          {/* Results Scorecard (6 Cols) */}
          <div className="lg:col-span-6">
            {supplierScorecard && (
              <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-6">
                <div className="text-center py-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Composite Score</span>
                  <p className="text-5xl font-black font-mono text-forest mt-1">{supplierScorecard.composite_score}/100</p>
                  <p className="text-xs font-bold text-slate-800 mt-2">{supplierScorecard.tier}</p>
                  <span className="inline-block mt-2 text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800">
                    Risk Level: {supplierScorecard.risk_level}
                  </span>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-800">Weighted Breakdown:</h4>
                  {supplierScorecard.breakdown?.map((b: any, i: number) => (
                    <div key={i} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-50">
                      <span>{b.criterion} ({b.weight})</span>
                      <span className="font-mono font-bold text-slate-900">{b.score}</span>
                    </div>
                  ))}
                </div>

                <div className="p-3 bg-agrigreen-50 rounded-xl text-xs text-forest font-semibold">
                  {supplierScorecard.recommendation}
                </div>
              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB 5: SMART IRRIGATION ADVISORY */}
      {activeTab === 'irrigation' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Inputs */}
          <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Evapotranspiration & Soil Moisture Inputs</h3>
            
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Crop Type</label>
                <select
                  value={irrigCrop}
                  onChange={(e) => setIrrigCrop(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                >
                  <option value="Valencia Oranges">Valencia Oranges (Kc = 0.75)</option>
                  <option value="Durum Wheat">Durum Wheat (Kc = 1.10)</option>
                  <option value="Egyptian Cotton">Egyptian Cotton (Kc = 1.15)</option>
                  <option value="Sugar Beet">Sugar Beet (Kc = 1.05)</option>
                  <option value="Processing Tomatoes">Processing Tomatoes (Kc = 1.10)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Soil Texture</label>
                <select
                  value={irrigSoil}
                  onChange={(e) => setIrrigSoil(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                >
                  <option value="Clay-Loam">Clay-Loam (Target 65% moisture)</option>
                  <option value="Sandy">Sandy (Target 40% moisture)</option>
                  <option value="Silt">Silt (Target 60% moisture)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Sensor Moisture (%)</label>
                  <input
                    type="number"
                    value={irrigMoisture}
                    onChange={(e) => setIrrigMoisture(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Field Size (Ha)</label>
                  <input
                    type="number"
                    value={irrigSize}
                    onChange={(e) => setIrrigSize(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Ambient Temp (°C)</label>
                  <input
                    type="number"
                    value={irrigTemp}
                    onChange={(e) => setIrrigTemp(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Humidity (%)</label>
                  <input
                    type="number"
                    value={irrigHumidity}
                    onChange={(e) => setIrrigHumidity(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-7">
            {irrigationResult && (
              <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">Irrigation Recommendation</h3>
                    <p className="text-xs text-slate-500">Deficit: {irrigationResult.moisture_deficit_pct}%</p>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 bg-amber-100 text-amber-800 rounded-full">
                    {irrigationResult.urgency_level}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-50">
                    <span className="text-[11px] text-slate-500 font-medium">Daily ETc Evapotranspiration</span>
                    <p className="text-2xl font-black font-mono text-slate-900 mt-1">{irrigationResult.daily_evapotranspiration_mm} mm/day</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-agrigreen-50">
                    <span className="text-[11px] text-forest font-medium">Required Daily Water Volume</span>
                    <p className="text-2xl font-black font-mono text-forest mt-1">{irrigationResult.daily_water_required_m3} m³</p>
                  </div>
                </div>

                {/* 7-Day Schedule */}
                <div>
                  <h4 className="text-xs font-bold text-slate-800 mb-2">7-Day Dynamic Irrigation Schedule:</h4>
                  <div className="grid grid-cols-7 gap-1 text-center font-mono text-xs">
                    {irrigationResult.weekly_schedule?.map((d: any, i: number) => (
                      <div key={i} className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-[10px] text-slate-400 block font-sans">{d.day}</span>
                        <span className="font-bold text-slate-900 block mt-1">{d.recommended_volume_m3 > 0 ? `${d.recommended_volume_m3}m³` : 'Rest'}</span>
                        <span className="text-[9px] text-slate-500">{d.run_time_hours} hrs</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs font-medium">
                  {irrigationResult.ai_water_saving_tip}
                </div>
              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB 6: MARKET INTELLIGENCE */}
      {activeTab === 'market' && marketIntel && (
        <div className="space-y-6">
          <div className="p-4 rounded-2xl bg-forest text-white text-xs font-medium">
            <strong>Market Sentiment:</strong> {marketIntel.global_market_sentiment}
          </div>

          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900">National Commodity Trade Balance & Volatility Matrix</h3>
            
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-200">
                  <tr>
                    <th className="p-3">Commodity</th>
                    <th className="p-3">Supply Volume</th>
                    <th className="p-3">Factory Demand</th>
                    <th className="p-3">Balance Gap</th>
                    <th className="p-3">Price Trend</th>
                    <th className="p-3">Volatility</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                  {marketIntel.commodities?.map((c: any) => (
                    <tr key={c.name} className="hover:bg-slate-50">
                      <td className="p-3 font-bold font-sans text-slate-900">{c.name}</td>
                      <td className="p-3">{c.supply_tons?.toLocaleString()} T</td>
                      <td className="p-3">{c.demand_tons?.toLocaleString()} T</td>
                      <td className={`p-3 font-bold ${c.balance.includes('Deficit') ? 'text-rose-600' : 'text-emerald-700'}`}>
                        {c.balance}
                      </td>
                      <td className="p-3 font-bold text-emerald-700">{c.price_trend}</td>
                      <td className="p-3">{c.volatility}</td>
                      <td className="p-3 font-sans text-slate-600">{c.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
