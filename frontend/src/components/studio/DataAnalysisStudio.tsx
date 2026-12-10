import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { api, API_BASE_ORIGIN } from '../../services/api';
import { DatasetItem, DatasetDetails } from '../../types';
import { 
  Upload, FileSpreadsheet, Sparkles, AlertTriangle, CheckCircle2, 
  BarChart3, PieChart, LineChart, ScatterChart, Download, Filter, 
  Search, MessageSquare, Send, Bot, User as UserIcon, RefreshCw, 
  ChevronRight, Database, ArrowUpDown, Info, Layers
} from 'lucide-react';
import { 
  ResponsiveContainer, BarChart, Bar, LineChart as ReLineChart, Line, 
  PieChart as RePieChart, Pie, Cell, AreaChart, Area, ScatterChart as ReScatterChart, 
  Scatter, XAxis, YAxis, Tooltip, CartesianGrid, Legend 
} from 'recharts';

const CHART_COLORS = ['#249B62', '#174D35', '#3B82F6', '#F59E0B', '#8B5CF6', '#EC4899', '#10B981', '#6366F1'];

export const DataAnalysisStudio: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();

  const [datasets, setDatasets] = useState<DatasetItem[]>([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState<number | null>(null);
  const [datasetDetails, setDatasetDetails] = useState<DatasetDetails | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  // Active studio sub-tab: 'dashboard' | 'table' | 'custom_chart' | 'quality'
  const [studioTab, setStudioTab] = useState<'dashboard' | 'table' | 'custom_chart' | 'quality'>('dashboard');

  // Custom Chart Builder state
  const [customChartType, setCustomChartType] = useState('bar');
  const [customXAxis, setCustomXAxis] = useState('');
  const [customYAxis, setCustomYAxis] = useState('');
  const [customAggregation, setCustomAggregation] = useState('sum');
  const [customChartData, setCustomChartData] = useState<any[]>([]);

  // Cleaning State
  const [isCleaning, setIsCleaning] = useState(false);
  const [cleanedDownloadUrl, setCleanedDownloadUrl] = useState('');

  // AI Chat State
  const [isChatOpen, setIsChatOpen] = useState(true);
  const [chatMessages, setChatMessages] = useState<Array<{
    role: 'user' | 'assistant';
    content: string;
    calculations?: Record<string, any>;
    chart_config?: any;
    relevant_records?: any[];
  }>>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatSending, setIsChatSending] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Table pagination and search
  const [tableSearch, setTableSearch] = useState('');
  const [tablePage, setTablePage] = useState(1);
  const rowsPerPage = 12;

  // Fetch initial datasets
  const loadDatasets = async () => {
    try {
      const list = await api.listDatasets();
      const safeList = Array.isArray(list) ? list : [];
      setDatasets(safeList);
      if (safeList.length > 0 && !selectedDatasetId) {
        setSelectedDatasetId(safeList[0].id);
      }
    } catch (err) {
      console.error('Failed to load datasets:', err);
      setDatasets([]);
    }
  };

  useEffect(() => {
    loadDatasets();
  }, [user?.id]);

  // Fetch dataset details when selectedDatasetId changes
  useEffect(() => {
    if (!selectedDatasetId) return;

    const fetchDetails = async () => {
      try {
        setIsLoading(true);
        const details = await api.getDatasetDetails(selectedDatasetId);
        setDatasetDetails(details);
        
        // Setup initial custom chart fields
        if (details.columns && details.columns.length > 0) {
          const numCol = details.columns.find((c: any) => c.detected_type === 'numeric');
          const catCol = details.columns.find((c: any) => c.detected_type === 'categorical' || c.detected_type === 'text');
          if (catCol) setCustomXAxis(catCol.name);
          else setCustomXAxis(details.columns[0].name);

          if (numCol) setCustomYAxis(numCol.name);
        }

        // Add welcome message to chat
        setChatMessages([
          {
            role: 'assistant',
            content: `Hello! I have loaded and indexed **${details.original_name}** (${details.row_count.toLocaleString()} rows, ${details.column_count} columns). You can ask me questions about profitability, regional yields, price averages, or anomalies.`
          }
        ]);

      } catch (err) {
        console.error('Failed to load dataset details:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDetails();
  }, [selectedDatasetId]);

  // Handle file drop / upload
  const handleFileUpload = async (file: File) => {
    setIsUploading(true);
    setUploadError('');
    try {
      const res = await api.uploadDataset(file);
      await loadDatasets();
      setSelectedDatasetId(res.dataset_id);
    } catch (err: any) {
      setUploadError(err.message || 'File upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  // Build custom chart
  const handleGenerateCustomChart = async () => {
    if (!selectedDatasetId || !customXAxis) return;
    try {
      const res = await api.getCustomChart({
        dataset_id: selectedDatasetId,
        chart_type: customChartType,
        x_axis: customXAxis,
        y_axis: customYAxis || undefined,
        aggregation: customAggregation
      });
      setCustomChartData(res.data);
    } catch (err) {
      console.error('Failed to generate chart:', err);
    }
  };

  // Handle data cleaning
  const handleCleanDataset = async () => {
    if (!selectedDatasetId) return;
    setIsCleaning(true);
    try {
      const res = await api.cleanDataset({
        dataset_id: selectedDatasetId,
        drop_duplicates: true,
        fill_missing: 'median',
        remove_outliers_columns: []
      });
      setCleanedDownloadUrl(`${API_BASE_ORIGIN}${res.download_url}`);
    } catch (err) {
      alert('Cleaning operation failed');
    } finally {
      setIsCleaning(false);
    }
  };

  // Chat message send
  const handleSendChat = async (questionText?: string) => {
    const q = questionText || chatInput;
    if (!q.trim() || !selectedDatasetId || isChatSending) return;

    const userMsg = { role: 'user' as const, content: q };
    setChatMessages((prev) => [...prev, userMsg]);
    if (!questionText) setChatInput('');
    setIsChatSending(true);

    try {
      const res = await api.chatWithDataset({
        dataset_id: selectedDatasetId,
        message: q
      });

      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.answer,
          calculations: res.calculations,
          chart_config: res.chart_config,
          relevant_records: res.relevant_records
        }
      ]);

      setTimeout(() => {
        if (chatScrollRef.current) {
          chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
        }
      }, 100);

    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Sorry, I encountered an error analyzing that specific query on this dataset.'
        }
      ]);
    } finally {
      setIsChatSending(false);
    }
  };

  // Table filtering
  const tableRows = datasetDetails?.preview_data || [];
  const filteredTableRows = tableRows.filter((row) =>
    Object.values(row).some((val) =>
      String(val).toLowerCase().includes(tableSearch.toLowerCase())
    )
  );
  const totalPages = Math.ceil(filteredTableRows.length / rowsPerPage) || 1;
  const paginatedRows = filteredTableRows.slice((tablePage - 1) * rowsPerPage, tablePage * rowsPerPage);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in">
      
      {/* Studio Header Banner */}
      <div className="bg-gradient-to-r from-forest via-slate-900 to-forest-dark text-white p-6 rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-300 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Enterprise Agricultural Data Science Studio</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {t('studio_title')}
          </h1>
          <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
            {t('studio_subtitle')}
          </p>
        </div>

        {/* Dataset Switcher & Upload Button */}
        <div className="flex items-center gap-3 self-start md:self-auto shrink-0">
          <select
            value={selectedDatasetId || ''}
            onChange={(e) => setSelectedDatasetId(Number(e.target.value))}
            className="px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-400"
          >
            {datasets.map((d) => (
              <option key={d.id} value={d.id} className="bg-slate-900 text-white">
                {d.original_name} ({d.file_format.toUpperCase()})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* File Dropzone / Uploader */}
      <div className="p-5 rounded-3xl bg-white border-2 border-dashed border-slate-300 hover:border-emerald-500 transition-colors text-center cursor-pointer group">
        <label className="cursor-pointer block">
          <input
            type="file"
            accept=".csv,.xlsx,.xls,.json,.pdf"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFileUpload(e.target.files[0]);
              }
            }}
            className="hidden"
          />
          <div className="flex flex-col items-center justify-center gap-2">
            <div className="w-12 h-12 rounded-2xl bg-agrigreen-100 text-forest flex items-center justify-center group-hover:scale-105 transition-transform">
              <Upload className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">
                {isUploading ? 'Uploading & Computing Statistics...' : t('drag_drop_text')}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">{t('supported_formats')}</p>
            </div>
          </div>
        </label>
        {uploadError && <p className="text-xs text-rose-600 font-semibold mt-2">{uploadError}</p>}
      </div>

      {/* Dataset Profile Metrics Bar */}
      {datasetDetails && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500">Data Health Score</span>
            <div className="flex items-center justify-between mt-1">
              <span className="text-2xl font-black font-mono text-forest">
                {datasetDetails.quality_metrics.quality_score}/100
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800">
                High Integrity
              </span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500">Dimensions</span>
            <p className="text-2xl font-black font-mono text-slate-900 mt-1">
              {datasetDetails.row_count.toLocaleString()} <span className="text-xs font-normal text-slate-400">x {datasetDetails.column_count}</span>
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500">Completeness</span>
            <p className="text-2xl font-black font-mono text-emerald-700 mt-1">
              {datasetDetails.quality_metrics.completeness_pct}%
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500">Duplicates Detected</span>
            <p className="text-2xl font-black font-mono text-slate-900 mt-1">
              {datasetDetails.quality_metrics.duplicates}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500">IQR Outliers</span>
            <p className="text-2xl font-black font-mono text-amber-600 mt-1">
              {Object.keys(datasetDetails.quality_metrics.outliers || {}).length} Cols
            </p>
          </div>

        </div>
      )}

      {/* Main Studio Work Area + Chat Drawer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Area: Sub-Tabs & Data Views (7 or 8 Cols) */}
        <div className={`space-y-6 transition-all ${isChatOpen ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
          
          {/* Sub-Tab Navigation */}
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <div className="flex gap-2">
              <button
                onClick={() => setStudioTab('dashboard')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  studioTab === 'dashboard' ? 'bg-forest text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Auto Dashboard</span>
              </button>

              <button
                onClick={() => setStudioTab('table')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  studioTab === 'table' ? 'bg-forest text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Data Table</span>
              </button>

              <button
                onClick={() => setStudioTab('custom_chart')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  studioTab === 'custom_chart' ? 'bg-forest text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <PieChart className="w-3.5 h-3.5" />
                <span>Chart Builder</span>
              </button>

              <button
                onClick={() => setStudioTab('quality')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  studioTab === 'quality' ? 'bg-forest text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Quality & Outliers</span>
              </button>
            </div>

            {/* Toggle AI Chat Drawer Button */}
            <button
              onClick={() => setIsChatOpen(!isChatOpen)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-emerald-800 flex items-center gap-1.5 transition"
            >
              <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
              <span>{isChatOpen ? 'Hide AI Chat' : 'Ask AI'}</span>
            </button>
          </div>

          {/* Sub-Tab 1: Auto Dashboard */}
          {studioTab === 'dashboard' && datasetDetails && (
            <div className="space-y-6">
              
              {/* Automated Insights Box */}
              <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <span>AI Automated Discoveries & Insights</span>
                </h3>
                <div className="space-y-2">
                  {datasetDetails.insights.map((ins, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{ins}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Suggested Recharts Visualizations */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Chart 1: Bar Chart */}
                <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-900">Crop Production by Governorate</h4>
                    <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded font-mono font-bold">Bar Chart</span>
                  </div>
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={datasetDetails.preview_data.slice(0, 8)}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="Governorate" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 12 }} />
                        <Bar dataKey="Production_Tons" fill="#249B62" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Chart 2: Revenue vs Profit */}
                <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-900">Yield per Hectare Distribution</h4>
                    <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded font-mono font-bold">Area Chart</span>
                  </div>
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={datasetDetails.preview_data.slice(0, 10)}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="Crop_Name" tick={{ fontSize: 9 }} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 12 }} />
                        <Area type="monotone" dataKey="Yield_Per_Ha_Tons" stroke="#174D35" fill="#C9E3CE" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* Sub-Tab 2: Interactive Data Table */}
          {studioTab === 'table' && datasetDetails && (
            <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
              
              {/* Table Toolbar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Search records in dataset..."
                    value={tableSearch}
                    onChange={(e) => { setTableSearch(e.target.value); setTablePage(1); }}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCleanDataset}
                    disabled={isCleaning}
                    className="px-3.5 py-2 rounded-xl bg-forest hover:bg-forest-dark text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isCleaning ? 'animate-spin' : ''}`} />
                    <span>{isCleaning ? 'Cleaning...' : t('clean_data_btn')}</span>
                  </button>

                  {cleanedDownloadUrl && (
                    <a
                      href={cleanedDownloadUrl}
                      download
                      className="px-3.5 py-2 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold text-xs transition flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{t('download_cleaned')}</span>
                    </a>
                  )}
                </div>
              </div>

              {/* Table Container */}
              <div className="overflow-x-auto custom-scrollbar border border-slate-100 rounded-2xl">
                <table className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      {datasetDetails.columns.slice(0, 7).map((c) => (
                        <th key={c.name} className="px-3.5 py-2.5">
                          <div className="flex items-center gap-1">
                            <span>{c.name}</span>
                            <span className="text-[9px] px-1 bg-slate-200 text-slate-600 rounded lowercase">
                              {c.detected_type}
                            </span>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedRows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/80 transition font-mono text-[11px]">
                        {datasetDetails.columns.slice(0, 7).map((c) => (
                          <td key={c.name} className="px-3.5 py-2.5 truncate max-w-xs">
                            {String(row[c.name] ?? '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between text-xs text-slate-500 pt-2">
                <span>Showing {(tablePage - 1) * rowsPerPage + 1} - {Math.min(tablePage * rowsPerPage, filteredTableRows.length)} of {filteredTableRows.length} rows</span>
                <div className="flex gap-1">
                  <button
                    disabled={tablePage <= 1}
                    onClick={() => setTablePage(tablePage - 1)}
                    className="px-3 py-1 rounded-lg border border-slate-200 disabled:opacity-40"
                  >
                    Prev
                  </button>
                  <span className="px-3 py-1 font-bold">{tablePage} / {totalPages}</span>
                  <button
                    disabled={tablePage >= totalPages}
                    onClick={() => setTablePage(tablePage + 1)}
                    className="px-3 py-1 rounded-lg border border-slate-200 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* Sub-Tab 3: Custom Chart Visualizer */}
          {studioTab === 'custom_chart' && datasetDetails && (
            <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Custom Visualization Studio</h3>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Chart Type</label>
                  <select
                    value={customChartType}
                    onChange={(e) => setCustomChartType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  >
                    <option value="bar">Bar Chart</option>
                    <option value="line">Line Chart</option>
                    <option value="area">Area Chart</option>
                    <option value="donut">Donut Chart</option>
                    <option value="scatter">Scatter Plot</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">X-Axis Column</label>
                  <select
                    value={customXAxis}
                    onChange={(e) => setCustomXAxis(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  >
                    {datasetDetails.columns.map((c) => (
                      <option key={c.name} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Y-Axis Metric</label>
                  <select
                    value={customYAxis}
                    onChange={(e) => setCustomYAxis(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  >
                    <option value="">None (Count frequency)</option>
                    {datasetDetails.columns.filter((c) => c.detected_type === 'numeric').map((c) => (
                      <option key={c.name} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Aggregation</label>
                  <select
                    value={customAggregation}
                    onChange={(e) => setCustomAggregation(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  >
                    <option value="sum">Sum</option>
                    <option value="avg">Average / Mean</option>
                    <option value="min">Minimum</option>
                    <option value="max">Maximum</option>
                    <option value="count">Count Records</option>
                  </select>
                </div>
              </div>

              <button
                onClick={handleGenerateCustomChart}
                className="w-full py-2.5 rounded-xl bg-forest hover:bg-forest-dark text-white font-bold text-xs transition flex items-center justify-center gap-2"
              >
                <BarChart3 className="w-4 h-4" />
                <span>Render Chart</span>
              </button>

              {customChartData.length > 0 && (
                <div className="h-72 w-full pt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    {customChartType === 'line' ? (
                      <ReLineChart data={customChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip />
                        <Line type="monotone" dataKey="value" stroke="#249B62" strokeWidth={2} />
                      </ReLineChart>
                    ) : customChartType === 'donut' ? (
                      <RePieChart>
                        <Tooltip />
                        <Pie data={customChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={85} paddingAngle={2}>
                          {customChartData.map((_, i) => (
                            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                      </RePieChart>
                    ) : (
                      <BarChart data={customChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip />
                        <Bar dataKey="value" fill="#249B62" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    )}
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}

          {/* Sub-Tab 4: Quality & Outliers Inspector */}
          {studioTab === 'quality' && datasetDetails && (
            <div className="space-y-4">
              <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  <span>IQR (Interquartile Range) Statistical Outliers</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Data points falling beyond Q1 - 1.5*IQR or Q3 + 1.5*IQR boundaries:
                </p>

                <div className="space-y-2">
                  {Object.entries(datasetDetails.quality_metrics.outliers || {}).map(([col, data]: any) => (
                    <div key={col} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                      <div className="flex items-center justify-between font-bold text-slate-900">
                        <span>{col}</span>
                        <span className="text-rose-600 font-mono">{data.count} Outliers</span>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                        <span>Normal Boundary: [{data.lower_bound}, {data.upper_bound}]</span>
                        <span>Samples: {data.sample_outliers?.join(', ')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Correlations */}
              {datasetDetails.correlations?.top_pairs && (
                <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-3">
                  <h3 className="text-sm font-bold text-slate-900">Pearson Correlation Matrix (Relationships)</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {datasetDetails.correlations.top_pairs.map((p, idx) => (
                      <div key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs flex items-center justify-between">
                        <div>
                          <p className="font-bold text-slate-800">{p.col1} ↔ {p.col2}</p>
                          <p className="text-[10px] text-slate-500">{p.relationship}</p>
                        </div>
                        <span className="font-mono font-black text-sm text-forest">
                          r = {p.correlation > 0 ? `+${p.correlation}` : p.correlation}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Right Area: AI Chat With Your Data Drawer (5 Cols) */}
        {isChatOpen && (
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden flex flex-col h-[700px] sticky top-20 animate-in fade-in">
            
            {/* Chat Header */}
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center text-white">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold leading-tight">AI Data Assistant</h3>
                  <p className="text-[10px] text-emerald-400">Context: {datasetDetails?.original_name || 'Active Dataset'}</p>
                </div>
              </div>
            </div>

            {/* Suggested Query Chips */}
            <div className="p-2.5 bg-slate-50 border-b border-slate-100 flex gap-1.5 overflow-x-auto custom-scrollbar">
              {[
                'What are the most profitable crops?',
                'Which region produces highest quantity?',
                'What is the average crop price?',
                'Show unusual outlier values'
              ].map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendChat(chip)}
                  className="px-2.5 py-1 rounded-full bg-white border border-slate-200 hover:border-emerald-500 hover:text-emerald-700 text-[10px] font-medium text-slate-600 whitespace-nowrap transition shrink-0"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Messages Scroll Area */}
            <div ref={chatScrollRef} className="flex-1 p-4 overflow-y-auto custom-scrollbar space-y-4 bg-slate-50/50">
              {chatMessages.map((msg, index) => (
                <div key={index} className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {msg.role === 'assistant' && (
                    <div className="w-7 h-7 rounded-lg bg-emerald-100 text-forest flex items-center justify-center shrink-0 text-xs font-bold mt-1">
                      AI
                    </div>
                  )}

                  <div className={`p-3.5 rounded-2xl max-w-[85%] text-xs leading-relaxed space-y-2 ${
                    msg.role === 'user'
                      ? 'bg-forest text-white shadow-xs rounded-tr-none'
                      : 'bg-white border border-slate-200 text-slate-800 shadow-xs rounded-tl-none'
                  }`}>
                    <div className="prose prose-xs max-w-none" dangerouslySetInnerHTML={{ __html: msg.content.replace(/\n/g, '<br/>') }} />

                    {/* Calculation Metrics Table */}
                    {msg.calculations && Object.keys(msg.calculations).length > 0 && (
                      <div className="mt-2 pt-2 border-t border-slate-100 grid grid-cols-2 gap-1 text-[11px]">
                        {Object.entries(msg.calculations).slice(0, 4).map(([k, v]) => (
                          <div key={k} className="p-1.5 rounded-lg bg-slate-50">
                            <span className="text-[10px] text-slate-500 block truncate">{k}</span>
                            <span className="font-mono font-bold text-slate-900">{String(v)}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Mini Dynamic Chart inside Chat */}
                    {msg.chart_config?.data && msg.chart_config.data.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-slate-100">
                        <p className="text-[10px] font-bold text-slate-500 mb-1">{msg.chart_config.title}</p>
                        <div className="h-36 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={msg.chart_config.data.slice(0, 5)}>
                              <XAxis dataKey="name" tick={{ fontSize: 8 }} />
                              <YAxis tick={{ fontSize: 8 }} />
                              <Tooltip contentStyle={{ fontSize: 10 }} />
                              <Bar dataKey="value" fill="#249B62" radius={[4, 4, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isChatSending && (
                <div className="flex gap-2 items-center text-xs text-slate-400">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></div>
                  <span>AI is computing calculations on actual dataset...</span>
                </div>
              )}
            </div>

            {/* Input Bar */}
            <form onSubmit={(e) => { e.preventDefault(); handleSendChat(); }} className="p-3 bg-white border-t border-slate-200 flex gap-2">
              <input
                type="text"
                placeholder={t('chat_placeholder')}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={isChatSending || !chatInput.trim()}
                className="p-2 rounded-xl bg-forest hover:bg-forest-dark text-white disabled:opacity-50 transition"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

          </div>
        )}

      </div>

    </div>
  );
};
