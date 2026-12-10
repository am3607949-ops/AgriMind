import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { Order } from '../../types';
import { 
  Truck, ShieldCheck, DollarSign, CheckCircle2, Clock, 
  MapPin, Phone, RefreshCw, ChevronRight, X, AlertCircle
} from 'lucide-react';

export const OrdersView: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      const data = await api.getOrders();
      const safeOrders = Array.isArray(data) ? data : [];
      setOrders(safeOrders);
      if (safeOrders.length > 0 && !selectedOrder) {
        setSelectedOrder(safeOrders[0]);
      }
    } catch (err) {
      console.error('Failed to load orders:', err);
      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [user?.id]);

  const handleUpdateDeliveryStatus = async (orderId: number, newStatus: string) => {
    setIsUpdatingStatus(true);
    try {
      await api.updateOrderStatus(orderId, {
        delivery_status: newStatus,
        payment_status: newStatus === 'completed' ? 'released' : undefined
      });
      await fetchOrders();
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({
          ...selectedOrder,
          delivery_status: newStatus as any,
          payment_status: newStatus === 'completed' ? 'released' : selectedOrder.payment_status
        });
      }
    } catch (err) {
      alert('Failed to update status');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-agrigreen-100 text-forest text-xs font-bold mb-2">
            <Truck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Escrow & Logistics Command Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Supply Chain Orders & Tracking
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Monitor real-time refrigerated fleet dispatch, checkpoint milestones, and smart escrow disbursements between farms and processing facilities.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-2 self-start md:self-auto shrink-0 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh Fleet Status</span>
        </button>
      </div>

      {/* Orders Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Orders List (5 Cols) */}
        <div className="lg:col-span-5 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block px-1">
            Active Procurement Shipments ({orders.length})
          </span>

          <div className="space-y-3">
            {orders.map((o) => {
              const isSelected = selectedOrder?.id === o.id;
              return (
                <div
                  key={o.id}
                  onClick={() => setSelectedOrder(o)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-br from-agrigreen-50 to-white border-2 border-emerald-500 shadow-md'
                      : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-900">{o.crop_name}</span>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-900 text-white">
                      {o.tracking_code}
                    </span>
                  </div>

                  <div className="text-xs text-slate-600 space-y-1">
                    <p className="truncate">🌾 <strong>{o.farmer_name}</strong> → 🏭 <strong>{o.factory_name}</strong></p>
                    <div className="flex items-center justify-between font-mono pt-1 text-[11px]">
                      <span>{o.agreed_quantity_tons} T @ ${o.agreed_price_per_ton}/T</span>
                      <span className="font-bold text-slate-900">${o.total_amount?.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-1 text-emerald-700 font-bold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span className="capitalize">{o.payment_status}</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-md font-bold uppercase text-[9px] bg-blue-100 text-blue-800">
                      {o.delivery_status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Tracking Details & Checkpoint Timeline (7 Cols) */}
        <div className="lg:col-span-7">
          {selectedOrder ? (
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-extrabold text-slate-900">{selectedOrder.crop_name} Shipment</h2>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 font-bold border border-blue-200">
                      {selectedOrder.delivery_status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">Tracking ID: <strong>{selectedOrder.tracking_code}</strong></p>
                </div>

                <div className="text-right">
                  <span className="text-[11px] text-slate-400 font-semibold block">Total Escrow Value</span>
                  <span className="text-2xl font-black font-mono text-forest">${selectedOrder.total_amount?.toLocaleString()}</span>
                </div>
              </div>

              {/* Delivery Details Card */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase block">Freight Carrier</span>
                  <p className="font-bold text-slate-900 mt-0.5">{selectedOrder.delivery_info?.carrier || 'AgriLogistics Pro'}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase block">Driver Contact</span>
                  <p className="font-mono text-slate-900 mt-0.5">{selectedOrder.delivery_info?.driver_phone || '+20 100 234 5678'}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase block">Escrow Protection</span>
                  <span className="inline-block mt-0.5 px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold text-[10px]">
                    100% Guaranteed
                  </span>
                </div>
              </div>

              {/* Status Update Quick Buttons (Simulating Live Logistics Progress) */}
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  Update Delivery Checkpoint State:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['scheduled', 'in_transit', 'delivered', 'completed'].map((st) => (
                    <button
                      key={st}
                      disabled={isUpdatingStatus || selectedOrder.delivery_status === st}
                      onClick={() => handleUpdateDeliveryStatus(selectedOrder.id, st)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold capitalize transition border ${
                        selectedOrder.delivery_status === st
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                    >
                      {st.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Checkpoint Timeline */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  Logistics Milestones & Audit Trail
                </h4>
                
                <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                  {selectedOrder.delivery_info?.checkpoints?.map((cp, idx) => (
                    <div key={idx} className="relative text-xs">
                      <div className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-emerald-600 ring-4 ring-white"></div>
                      <div className="flex items-center justify-between font-bold text-slate-900">
                        <span>{cp.status}</span>
                        <span className="text-[10px] text-slate-400 font-mono font-normal">{cp.timestamp}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{cp.location}</p>
                      <p className="text-xs text-slate-600 mt-1 bg-slate-50 p-2 rounded-lg border border-slate-100">{cp.note}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          ) : (
            <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 text-slate-400 text-xs">
              Select an order to view live logistics milestones and escrow status.
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
