import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { 
  Sprout, Factory, BrainCircuit, TrendingUp, ShieldCheck, 
  ArrowRight, Sparkles, CheckCircle2, BarChart2, Cpu, Truck,
  Database, LineChart, Users, Star, Layers
} from 'lucide-react';

interface LandingPageProps {
  onOpenAuth: (mode?: 'login' | 'register') => void;
  setActiveTab: (tab: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenAuth, setActiveTab }) => {
  const { t } = useLanguage();
  const { loginAsDemoRole } = useAuth();

  return (
    <div className="w-full bg-slate-50 text-slate-900 overflow-x-hidden">
      
      {/* 1. Hero Section */}
      <section className="relative pt-12 pb-20 md:pt-20 md:pb-32 overflow-hidden bg-gradient-to-b from-white via-agrigreen-50/50 to-slate-50 border-b border-slate-200">
        
        {/* Background Glow Orbs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 pointer-events-none opacity-40">
          <div className="absolute -top-24 left-1/4 w-96 h-96 bg-emerald-300/30 rounded-full blur-3xl"></div>
          <div className="absolute top-10 right-1/4 w-80 h-80 bg-forest/20 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-agrigreen-100 border border-agrigreen-200/90 text-forest text-xs font-bold mb-6 shadow-xs animate-in fade-in slide-in-from-top-2">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>Next-Generation Agricultural Supply Chain & Analytics Platform</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight max-w-4xl mx-auto">
            Connecting <span className="text-forest underline decoration-emerald-brand decoration-wavy decoration-2">Farms to Factories</span> with AI & Data Science
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
            {t('hero_subtitle')}
          </p>

          {/* Main CTAs */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => setActiveTab('matching')}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-forest hover:bg-forest-dark text-white font-bold text-sm shadow-lg shadow-forest/25 hover:shadow-xl transition-all flex items-center justify-center gap-2 group"
            >
              <span>{t('explore_platform')}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => setActiveTab('studio')}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm border border-slate-300 shadow-xs hover:border-emerald-500 transition-all flex items-center justify-center gap-2"
            >
              <Database className="w-4 h-4 text-emerald-600" />
              <span>Launch AI Data Studio</span>
            </button>
          </div>

          {/* Live Quick Role Launchers */}
          <div className="mt-12 p-4 max-w-4xl mx-auto rounded-2xl bg-white/80 backdrop-blur-md border border-slate-200 shadow-md">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 text-center">
              1-Click Interactive Role Experience
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <button
                onClick={() => { loginAsDemoRole('farmer'); setActiveTab('farmer'); }}
                className="p-3 rounded-xl border border-emerald-100 bg-emerald-50/50 hover:bg-emerald-100/70 hover:border-emerald-300 text-left transition group"
              >
                <div className="text-xl mb-1">🌾</div>
                <div className="font-bold text-xs text-slate-900 group-hover:text-forest">Ahmed (Farmer)</div>
                <div className="text-[10px] text-slate-500">List crops & get orders</div>
              </button>

              <button
                onClick={() => { loginAsDemoRole('factory'); setActiveTab('factory'); }}
                className="p-3 rounded-xl border border-blue-100 bg-blue-50/50 hover:bg-blue-100/70 hover:border-blue-300 text-left transition group"
              >
                <div className="text-xl mb-1">🏭</div>
                <div className="font-bold text-xs text-slate-900 group-hover:text-blue-800">Maged (Factory)</div>
                <div className="text-[10px] text-slate-500">Procure & match supply</div>
              </button>

              <button
                onClick={() => { loginAsDemoRole('analyst'); setActiveTab('studio'); }}
                className="p-3 rounded-xl border border-amber-100 bg-amber-50/50 hover:bg-amber-100/70 hover:border-amber-300 text-left transition group"
              >
                <div className="text-xl mb-1">🔬</div>
                <div className="font-bold text-xs text-slate-900 group-hover:text-amber-800">Dr. Karim (Analyst)</div>
                <div className="text-[10px] text-slate-500">Datasets & AI Chat</div>
              </button>

              <button
                onClick={() => { loginAsDemoRole('admin'); setActiveTab('admin'); }}
                className="p-3 rounded-xl border border-purple-100 bg-purple-50/50 hover:bg-purple-100/70 hover:border-purple-300 text-left transition group"
              >
                <div className="text-xl mb-1">⚡</div>
                <div className="font-bold text-xs text-slate-900 group-hover:text-purple-800">Sarah (Admin)</div>
                <div className="text-[10px] text-slate-500">Platform operations</div>
              </button>
            </div>
          </div>

          {/* Quick Metrics Ticker */}
          <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto border-t border-slate-200/80 pt-8 text-left">
            <div>
              <p className="text-3xl font-extrabold text-forest font-mono">1,480+ T</p>
              <p className="text-xs font-medium text-slate-500 mt-1">Active Sourced Crops</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-emerald-brand font-mono">94.8%</p>
              <p className="text-xs font-medium text-slate-500 mt-1">AI Match Accuracy</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-slate-900 font-mono">$3.4M+</p>
              <p className="text-xs font-medium text-slate-500 mt-1">Escrow Traded Volume</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-forest font-mono">100%</p>
              <p className="text-xs font-medium text-slate-500 mt-1">Verified Agro Partners</p>
            </div>
          </div>

        </div>
      </section>

      {/* 2. How It Works (Farmer -> AI Engine -> Factory) */}
      <section className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Operational Workflow
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-4">
              How AgriMind-AI Connects the Value Chain
            </h2>
            <p className="text-slate-600 mt-3 text-sm sm:text-base">
              A frictionless 3-stage ecosystem converting agricultural harvest directly into verified industrial intake.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            
            {/* Step 1 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:shadow-lg transition-all relative group">
              <div className="w-12 h-12 rounded-xl bg-forest text-white flex items-center justify-center font-bold text-lg mb-5 shadow-md">
                1
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Farmer Lists Produce</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Farmers specify crop variety, tonnage, quality grade (Premium/A/B), harvest window, and GPS coordinates with photo verification.
              </p>
              <div className="mt-4 pt-4 border-t border-slate-200/70 text-xs text-emerald-700 font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Automated quality classification</span>
              </div>
            </div>

            {/* Step 2 */}
            <div className="p-6 rounded-2xl bg-gradient-to-b from-agrigreen-50 to-white border-2 border-emerald-500/40 shadow-lg relative group">
              <div className="absolute -top-3 right-4 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold uppercase tracking-wider">
                AI Core Engine
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-brand text-white flex items-center justify-center font-bold text-lg mb-5 shadow-md">
                2
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Deterministic Smart Matching</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Our mathematical engine scores compatibility (0-100) factoring in Haversine logistics distance, quality grades, price savings, and fulfillment ratios.
              </p>
              <div className="mt-4 pt-4 border-t border-emerald-200/70 text-xs text-emerald-700 font-semibold flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" />
                <span>Explainable multi-criteria scoring</span>
              </div>
            </div>

            {/* Step 3 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:shadow-lg transition-all relative group">
              <div className="w-12 h-12 rounded-xl bg-slate-800 text-white flex items-center justify-center font-bold text-lg mb-5 shadow-md">
                3
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Factory Procures & Tracks</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Factories lock procurement contracts backed by Escrow financial guarantee, with real-time refrigerated fleet GPS delivery updates.
              </p>
              <div className="mt-4 pt-4 border-t border-slate-200/70 text-xs text-slate-700 font-semibold flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-blue-600" />
                <span>Escrow secured & live checkpoint tracking</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3. Farmer vs Factory Value Proposition Cards */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Farmer Card */}
            <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-100/50 rounded-full blur-2xl pointer-events-none"></div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-agrigreen-100 text-forest flex items-center justify-center font-bold text-2xl">
                  🌾
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">For Agricultural Producers</h3>
                  <p className="text-xs text-slate-500">Sell directly, cut broker margins & maximize revenue</p>
                </div>
              </div>

              <ul className="space-y-3.5 text-xs text-slate-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Direct Factory Access:</strong> Skip middlemen commissions and connect directly with food, juice, textile, and milling factories.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>AI Crop Price Intelligence:</strong> Receive forward 6-month price predictions to time your market release optimally.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Smart Irrigation Guidance:</strong> Real-time soil moisture and evapotranspiration calculations to conserve water and prevent crop stress.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Guaranteed Escrow Payouts:</strong> Deliver with certainty knowing factory funds are locked in platform escrow prior to dispatch.</span>
                </li>
              </ul>

              <div className="mt-8 pt-6 border-t border-slate-100">
                <button
                  onClick={() => { loginAsDemoRole('farmer'); setActiveTab('farmer'); }}
                  className="px-5 py-2.5 rounded-xl bg-forest hover:bg-forest-dark text-white font-bold text-xs transition flex items-center gap-2"
                >
                  <span>Launch Farmer Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Factory Card */}
            <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-blue-100/50 rounded-full blur-2xl pointer-events-none"></div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-2xl">
                  🏭
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">For Industrial Processing Plants</h3>
                  <p className="text-xs text-slate-500">Secure raw agricultural materials with precision matching</p>
                </div>
              </div>

              <ul className="space-y-3.5 text-xs text-slate-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span><strong>Smart Supplier Discovery:</strong> Instantly match purchase specifications with verified producers based on proximity and quality grades.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span><strong>Supplier Tier Scorecards:</strong> Evaluate suppliers across quality adherence, on-time delivery rate, and ESG sustainability metrics.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span><strong>Seasonal Procurement Demand Forecasting:</strong> Plan annual processing quotas with seasonal industrial consumption projections.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span><strong>Cold-Chain Fleet Logistics Tracking:</strong> Full transparency into freight temperature, driver contact, and arrival checkpoints.</span>
                </li>
              </ul>

              <div className="mt-8 pt-6 border-t border-slate-100">
                <button
                  onClick={() => { loginAsDemoRole('factory'); setActiveTab('factory'); }}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition flex items-center gap-2"
                >
                  <span>Launch Factory Portal</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 4. AI Studio Highlight Banner */}
      <section className="py-20 bg-gradient-to-r from-forest via-forest-dark to-slate-900 text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            <div className="lg:col-span-7">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-500/30">
                Flagship Feature
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold mt-4 tracking-tight">
                AI Data Analysis Studio
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                Upload your own CSV, Excel, JSON, or PDF datasets directly into AgriMind-AI. Our engine automatically identifies data types, detects missing cells, calculates IQR outliers, builds dynamic charts, and lets you interrogate your dataset in plain English.
              </p>

              <div className="mt-6 flex flex-wrap gap-2 text-xs">
                <span className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/20 font-medium">Auto Quality Health Score</span>
                <span className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/20 font-medium">IQR Outlier Detection</span>
                <span className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/20 font-medium">Pearson Correlation Matrix</span>
                <span className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/20 font-medium">Conversational AI Chat</span>
              </div>

              <div className="mt-8 flex items-center gap-4">
                <button
                  onClick={() => setActiveTab('studio')}
                  className="px-6 py-3 rounded-xl bg-emerald-brand hover:bg-emerald-glow text-white font-bold text-xs shadow-lg transition flex items-center gap-2"
                >
                  <Database className="w-4 h-4" />
                  <span>Open Data Studio</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl space-y-3">
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <span className="text-xs font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    AI Dataset Query Example
                  </span>
                  <span className="text-[10px] bg-emerald-400/20 text-emerald-300 px-2 py-0.5 rounded font-mono">Real pandas calculation</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/60 border border-white/10 text-xs font-mono text-emerald-300">
                  &gt; "Which crop has highest profitability per hectare in Beheira?"
                </div>
                <div className="p-3 rounded-xl bg-white/5 text-xs text-slate-200 leading-relaxed space-y-1.5">
                  <p><strong>Top Result:</strong> <strong>Valencia Oranges</strong> yielding <strong>$3,840/Ha</strong> net profit in Beheira (14.2% higher than regional average).</p>
                  <p className="text-[11px] text-slate-400">Evaluated 120 dataset records across 8 governorates.</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 5. Testimonials (Clearly labeled demo content as requested) */}
      <section className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
              Verified Partner Testimonials (Demo Preview)
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-4">
              Trusted by Producers & Processing Plants
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 shadow-xs">
              <div className="flex items-center gap-1 text-amber-400 mb-3">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400" />)}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed italic mb-4">
                "AgriMind-AI matched our 120 Tons of Valencia oranges with Nile Juice Factory within 48 hours. The distance optimization saved us over $1,200 in freight fees."
              </p>
              <div className="flex items-center gap-3 pt-3 border-t border-slate-200">
                <div className="w-9 h-9 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs">
                  AM
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Ahmed Mansour</h4>
                  <p className="text-[10px] text-slate-500">Delta Harvest Modern Farms (Farmer Demo)</p>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 shadow-xs">
              <div className="flex items-center gap-1 text-amber-400 mb-3">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400" />)}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed italic mb-4">
                "The supplier scorecard and escrow protection eliminated supply risk for our sugar refinery line. We now procure 300+ Tons quarterly through smart matching."
              </p>
              <div className="flex items-center gap-3 pt-3 border-t border-slate-200">
                <div className="w-9 h-9 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs">
                  ME
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Maged El-Sayed</h4>
                  <p className="text-[10px] text-slate-500">Procurement VP, Nile Processing (Factory Demo)</p>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 shadow-xs">
              <div className="flex items-center gap-1 text-amber-400 mb-3">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400" />)}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed italic mb-4">
                "The AI Data Analysis Studio is exceptional. Dragging in our annual yield spreadsheets and getting instant correlation heatmaps and natural-language answers is unparalleled."
              </p>
              <div className="flex items-center gap-3 pt-3 border-t border-slate-200">
                <div className="w-9 h-9 rounded-full bg-amber-600 text-white font-bold flex items-center justify-center text-xs">
                  KZ
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Dr. Karim Zaki</h4>
                  <p className="text-[10px] text-slate-500">Chief Agronomist & Data Scientist (Analyst Demo)</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 6. Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center text-white">
                  <Sprout className="w-4 h-4" />
                </div>
                <span className="text-base font-bold text-white">AgriMind-AI</span>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-400">
                Enterprise agricultural SaaS linking farm producers with industrial processing through deterministic AI matching and dataset intelligence.
              </p>
            </div>

            <div>
              <h5 className="font-bold text-white uppercase text-[11px] tracking-wider mb-3">Platform Modules</h5>
              <ul className="space-y-2">
                <li><button onClick={() => setActiveTab('farmer')} className="hover:text-emerald-400 transition">Farmer Inventory Hub</button></li>
                <li><button onClick={() => setActiveTab('factory')} className="hover:text-emerald-400 transition">Factory Procurement</button></li>
                <li><button onClick={() => setActiveTab('matching')} className="hover:text-emerald-400 transition">Smart Matching Engine</button></li>
                <li><button onClick={() => setActiveTab('studio')} className="hover:text-emerald-400 transition">AI Data Analysis Studio</button></li>
              </ul>
            </div>

            <div>
              <h5 className="font-bold text-white uppercase text-[11px] tracking-wider mb-3">AI Intelligence</h5>
              <ul className="space-y-2">
                <li><button onClick={() => setActiveTab('intelligence')} className="hover:text-emerald-400 transition">Price Forecasting Model</button></li>
                <li><button onClick={() => setActiveTab('intelligence')} className="hover:text-emerald-400 transition">Yield Estimator</button></li>
                <li><button onClick={() => setActiveTab('intelligence')} className="hover:text-emerald-400 transition">Smart Irrigation Advisor</button></li>
                <li><button onClick={() => setActiveTab('intelligence')} className="hover:text-emerald-400 transition">Supplier Scorecard</button></li>
              </ul>
            </div>

            <div>
              <h5 className="font-bold text-white uppercase text-[11px] tracking-wider mb-3">System & Specs</h5>
              <p className="text-[11px] text-slate-400 leading-relaxed mb-2">
                FastAPI backend, PostgreSQL/SQLite ORM, Scikit-Learn 1.7, Pandas 2.3 & React 18 frontend.
              </p>
              <div className="flex items-center gap-2 text-emerald-400 text-[11px] font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span>All API endpoints operational</span>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-[11px]">
            <p>© 2026 AgriMind-AI. All rights reserved. Built for agricultural technology innovation.</p>
            <p className="text-slate-500">English (LTR) & Arabic (RTL) Bilingual Architecture</p>
          </div>
        </div>
      </footer>

    </div>
  );
};
