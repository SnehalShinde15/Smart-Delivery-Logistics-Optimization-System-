import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  TrendingUp, 
  Clock, 
  DollarSign, 
  Package, 
  Zap,
  ChevronDown,
  Leaf,
  Timer,
  Fuel
} from 'lucide-react';
import { cn, formatCurrency } from '../lib/utils';
import { fadeIn, slideUp } from '../lib/animations';

const AlgorithmCard = ({ title, icon: Icon, color, description, result, isOpen, onToggle }) => {
  return (
    <div className="card overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", color)}>
            <Icon className="w-5 h-5 text-white" />
          </div>
          <div className="text-left">
            <h4 className="font-semibold text-gray-900">{title}</h4>
            <p className="text-sm text-gray-500">{description}</p>
          </div>
        </div>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="w-5 h-5 text-gray-400" />
        </motion.div>
      </button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-gray-100"
          >
            <div className="p-4 bg-gray-50/50">
              {result}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ImpactCard = ({ icon: Icon, label, value, unit, color }) => (
  <motion.div 
    whileHover={{ y: -2 }}
    className="card p-4 flex items-center gap-4"
  >
    <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", color)}>
      <Icon className="w-6 h-6 text-white" />
    </div>
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-bold text-gray-900">
        {value} <span className="text-sm font-normal text-gray-500">{unit}</span>
      </p>
    </div>
  </motion.div>
);

const ResultsPanel = ({ result, loading }) => {
  const [openAlgo, setOpenAlgo] = useState(null);

  if (loading) {
    return (
      <div className="card p-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600 font-medium">Optimizing routes...</p>
            <p className="text-sm text-gray-400 mt-1">Running DAA algorithms</p>
          </div>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="card p-6">
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Zap className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">No Results Yet</h3>
          <p className="text-sm text-gray-500">Select orders and click Optimize to see results</p>
        </div>
      </div>
    );
  }

  const { summary, algorithms, impact } = result;

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card p-4 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
              <Package className="w-4 h-4 text-primary" />
            </div>
            <span className="text-sm text-gray-600">Orders</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{summary.totalOrders}</p>
        </div>
        
        <div className="card p-4 bg-gradient-to-br from-green-500/5 to-green-500/10 border-green-500/20">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-green-600" />
            </div>
            <span className="text-sm text-gray-600">Profit</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{formatCurrency(summary.totalProfit)}</p>
        </div>
      </div>

      {/* Impact Metrics */}
      {impact && (
        <div>
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Leaf className="w-5 h-5 text-green-500" />
            Environmental Impact
          </h3>
          <div className="space-y-3">
            <ImpactCard
              icon={Fuel}
              label="Fuel Saved"
              value={impact.fuelSaved}
              unit="L"
              color="bg-amber-500"
            />
            <ImpactCard
              icon={Timer}
              label="Time Saved"
              value={impact.timeSaved}
              unit="min"
              color="bg-blue-500"
            />
            <ImpactCard
              icon={Leaf}
              label="CO₂ Reduced"
              value={impact.co2Reduced}
              unit="kg"
              color="bg-green-500"
            />
          </div>
        </div>
      )}

      {/* Algorithms */}
      <div>
        <h3 className="font-semibold text-gray-900 mb-3">Algorithm Results</h3>
        <div className="space-y-3">
          {algorithms.tsp && (
            <AlgorithmCard
              title="TSP Route Optimization"
              icon={TrendingUp}
              color="bg-gradient-to-br from-red-500 to-red-600"
              description="Optimal delivery sequence"
              isOpen={openAlgo === 'tsp'}
              onToggle={() => setOpenAlgo(openAlgo === 'tsp' ? null : 'tsp')}
              result={
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Distance:</span>
                    <span className="font-semibold">{algorithms.tsp.totalDistance} km</span>
                  </div>
                  {algorithms.tsp.roadDistance && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Road Distance:</span>
                      <span className="font-semibold text-green-600">{algorithms.tsp.roadDistance} km</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Stops:</span>
                    <span className="font-semibold">{algorithms.tsp.route?.length}</span>
                  </div>
                </div>
              }
            />
          )}
          
          {algorithms.greedyScheduler && (
            <AlgorithmCard
              title="Greedy Scheduler"
              icon={Clock}
              color="bg-gradient-to-br from-amber-500 to-amber-600"
              description="Deadline-based prioritization"
              isOpen={openAlgo === 'greedy'}
              onToggle={() => setOpenAlgo(openAlgo === 'greedy' ? null : 'greedy')}
              result={
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Scheduled:</span>
                    <span className="font-semibold">{algorithms.greedyScheduler.totalOrders} orders</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Expected Profit:</span>
                    <span className="font-semibold text-green-600">${algorithms.greedyScheduler.totalProfit}</span>
                  </div>
                </div>
              }
            />
          )}
          
          {algorithms.knapsack && (
            <AlgorithmCard
              title="Knapsack Optimizer"
              icon={Package}
              color="bg-gradient-to-br from-green-500 to-green-600"
              description="Capacity-based selection"
              isOpen={openAlgo === 'knapsack'}
              onToggle={() => setOpenAlgo(openAlgo === 'knapsack' ? null : 'knapsack')}
              result={
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Selected Orders:</span>
                    <span className="font-semibold">{algorithms.knapsack.selectedOrders?.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Max Profit:</span>
                    <span className="font-semibold text-green-600">${algorithms.knapsack.totalProfit}</span>
                  </div>
                  <div className="mt-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-500">Capacity Used</span>
                      <span className="font-medium">{algorithms.knapsack.utilization}%</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-green-500 to-green-600 rounded-full transition-all duration-500"
                        style={{ width: `${algorithms.knapsack.utilization}%` }}
                      />
                    </div>
                  </div>
                </div>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ResultsPanel;
