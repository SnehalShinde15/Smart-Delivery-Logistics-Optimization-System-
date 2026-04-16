import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Zap, 
  Package, 
  Check, 
  ArrowRight,
  Clock,
  DollarSign,
  MapPin,
  RotateCcw,
  Loader2
} from 'lucide-react';
import { cn, formatCurrency } from '../lib/utils';
import optimizationService from '../services/optimizationService';

const OrderCard = ({ order, isSelected, onToggle }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      onClick={() => onToggle(order._id)}
      className={cn(
        "p-4 rounded-xl border-2 cursor-pointer transition-all",
        isSelected 
          ? "border-primary bg-primary/5" 
          : "border-gray-200 bg-white hover:border-gray-300"
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn(
          "w-5 h-5 rounded border-2 flex items-center justify-center transition-colors mt-0.5",
          isSelected ? "border-primary bg-primary" : "border-gray-300"
        )}>
          {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-gray-900">{order.orderNumber}</span>
            <span className="px-2 py-0.5 text-xs font-medium bg-gray-100 text-gray-600 rounded-full">
              {order.weight}kg
            </span>
          </div>
          
          <div className="space-y-1 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
              <span className="truncate">{order.source?.address}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
              <span className="truncate">{order.destination?.address}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4 mt-2">
            <span className="text-sm font-medium text-primary">{formatCurrency(order.profit)}</span>
            <span className="text-sm text-gray-400">{order.distance?.toFixed(1)} km</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const OptimizePage = ({ orders, onOptimizationComplete }) => {
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [optimizationName, setOptimizationName] = useState('');
  const [result, setResult] = useState(null);

  const handleToggleOrder = (orderId) => {
    setSelectedOrders(prev => 
      prev.includes(orderId) 
        ? prev.filter(id => id !== orderId)
        : [...prev, orderId]
    );
  };

  const handleSelectAll = () => {
    if (selectedOrders.length === orders.length) {
      setSelectedOrders([]);
    } else {
      setSelectedOrders(orders.map(o => o._id));
    }
  };

  const handleOptimize = async () => {
    if (selectedOrders.length === 0) return;

    setLoading(true);
    setResult(null);
    
    try {
      const data = await optimizationService.optimize(
        selectedOrders, 
        optimizationName || undefined
      );
      
      setResult(data);
      onOptimizationComplete?.(data);
    } catch (error) {
      console.error('Optimization failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const selectedWeight = orders
    .filter(o => selectedOrders.includes(o._id))
    .reduce((sum, o) => sum + (o.weight || 0), 0);

  const selectedProfit = orders
    .filter(o => selectedOrders.includes(o._id))
    .reduce((sum, o) => sum + (o.profit || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-gray-900">Optimize Routes</h2>
          <p className="text-gray-500 mt-1">Select orders and run optimization algorithms</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Selection */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Package className="w-5 h-5 text-primary" />
                Select Orders
              </h3>
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-500">
                  {selectedOrders.length} of {orders.length} selected
                </span>
                <button
                  onClick={handleSelectAll}
                  className="text-sm text-primary font-medium hover:underline"
                >
                  {selectedOrders.length === orders.length ? 'Deselect All' : 'Select All'}
                </button>
              </div>
            </div>

            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
              {orders.map((order) => (
                <OrderCard
                  key={order._id}
                  order={order}
                  isSelected={selectedOrders.includes(order._id)}
                  onToggle={handleToggleOrder}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Optimization Panel */}
        <div className="space-y-4">
          {/* Selected Summary */}
          <div className="card p-4">
            <h3 className="font-semibold text-gray-900 mb-4">Selection Summary</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Orders</span>
                <span className="font-semibold text-gray-900">{selectedOrders.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Total Weight</span>
                <span className="font-semibold text-gray-900">{selectedWeight.toFixed(1)} kg</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Est. Profit</span>
                <span className="font-semibold text-green-600">{formatCurrency(selectedProfit)}</span>
              </div>
            </div>
          </div>

          {/* Optimization Settings */}
          <div className="card p-4">
            <h3 className="font-semibold text-gray-900 mb-4">Optimization Settings</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Optimization Name (Optional)
                </label>
                <input
                  type="text"
                  value={optimizationName}
                  onChange={(e) => setOptimizationName(e.target.value)}
                  placeholder="e.g., Morning Route"
                  className="input-field"
                />
              </div>
            </div>
          </div>

          {/* Run Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleOptimize}
            disabled={selectedOrders.length === 0 || loading}
            className="w-full btn-primary flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed py-4"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Optimizing...
              </>
            ) : (
              <>
                <Zap className="w-5 h-5" />
                Run Optimization
              </>
            )}
          </motion.button>

          {/* Results */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="card p-4 bg-green-50 border-green-200"
              >
                <div className="flex items-center gap-2 text-green-800 mb-3">
                  <Check className="w-5 h-5" />
                  <span className="font-semibold">Optimization Complete!</span>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Total Distance</span>
                    <span className="font-semibold">{result.summary?.totalDistance} km</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Est. Time</span>
                    <span className="font-semibold">{result.optimization?.estimatedTime} min</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Total Profit</span>
                    <span className="font-semibold text-green-600">{formatCurrency(result.summary?.totalProfit)}</span>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setResult(null)}
                  className="w-full mt-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Run Again
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default OptimizePage;
