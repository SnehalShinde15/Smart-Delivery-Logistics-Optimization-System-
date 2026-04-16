import React from 'react';
import { motion } from 'framer-motion';
import { 
  Route, 
  Clock, 
  Fuel, 
  TrendingUp, 
  ArrowRight,
  CheckCircle,
  Package,
  MapPin,
  Zap,
  BarChart3,
  Target,
  Layers,
  GitBranch
} from 'lucide-react';
import { cn, formatCurrency } from '../lib/utils';
import { fadeIn, staggerContainer, staggerItem } from '../lib/animations';

const AlgorithmCard = ({ title, icon: Icon, description, usage, complexity, impact, color }) => (
  <motion.div 
    variants={staggerItem}
    className="card p-6 hover:shadow-lg transition-shadow"
  >
    <div className="flex items-start gap-4">
      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0", color)}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div className="flex-1">
        <h3 className="font-bold text-lg text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-600 text-sm mb-3">{description}</p>
        
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-primary" />
            <span className="text-sm text-gray-700"><strong>Use:</strong> {usage}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-secondary" />
            <span className="text-sm text-gray-700"><strong>Complexity:</strong> {complexity}</span>
          </div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-green-500" />
            <span className="text-sm text-gray-700"><strong>Impact:</strong> {impact}</span>
          </div>
        </div>
      </div>
    </div>
  </motion.div>
);

const FlowStep = ({ number, title, description, icon: Icon, isLast }) => (
  <div className="flex items-start gap-4">
    <div className="flex flex-col items-center">
      <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm">
        {number}
      </div>
      {!isLast && (
        <div className="w-0.5 h-16 bg-gradient-to-b from-primary to-primary/20 mt-2" />
      )}
    </div>
    <div className="flex-1 pb-8">
      <div className="flex items-center gap-2 mb-1">
        <Icon className="w-5 h-5 text-primary" />
        <h4 className="font-semibold text-gray-900">{title}</h4>
      </div>
      <p className="text-sm text-gray-600">{description}</p>
    </div>
  </div>
);

const MetricCard = ({ title, value, unit, icon: Icon, color, description }) => (
  <motion.div 
    whileHover={{ y: -4 }}
    className="card p-5"
  >
    <div className="flex items-center gap-3 mb-3">
      <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", color)}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <span className="text-sm font-medium text-gray-600">{title}</span>
    </div>
    <div className="flex items-baseline gap-1">
      <span className="text-3xl font-bold text-gray-900">{value}</span>
      <span className="text-sm text-gray-500">{unit}</span>
    </div>
    {description && (
      <p className="text-xs text-gray-500 mt-2">{description}</p>
    )}
  </motion.div>
);

const ComparisonRow = ({ label, before, after, saved, unit }) => {
  const savedPercent = before > 0 ? ((saved / before) * 100).toFixed(1) : 0;
  
  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
      <span className="font-medium text-gray-700 w-32">{label}</span>
      <div className="flex-1 flex items-center justify-center gap-8">
        <div className="text-center">
          <span className="text-sm text-gray-500 block">Before</span>
          <span className="text-lg font-semibold text-gray-600">{before} {unit}</span>
        </div>
        <ArrowRight className="w-5 h-5 text-gray-400" />
        <div className="text-center">
          <span className="text-sm text-gray-500 block">After</span>
          <span className="text-lg font-semibold text-green-600">{after} {unit}</span>
        </div>
      </div>
      <div className="text-right w-32">
        <span className="text-sm text-green-600 font-semibold">-{savedPercent}%</span>
        <span className="text-xs text-gray-500 block">{saved} {unit} saved</span>
      </div>
    </div>
  );
};

const AnalyticsPage = ({ currentOptimization, optimizationHistory }) => {
  const algorithms = [
    {
      title: "Dijkstra's Algorithm",
      icon: Route,
      description: "Finds the shortest path between two points in a weighted graph. Uses a greedy approach to always extend the shortest known path.",
      usage: "Calculates optimal route between consecutive delivery points",
      complexity: "O((V + E) log V)",
      impact: "Reduces travel distance by avoiding unnecessary detours",
      color: "bg-blue-500"
    },
    {
      title: "Floyd-Warshall",
      icon: Layers,
      description: "Computes shortest paths between all pairs of vertices simultaneously using dynamic programming.",
      usage: "Builds complete distance matrix for all locations",
      complexity: "O(V³)",
      impact: "Enables rapid distance lookups during route planning",
      color: "bg-purple-500"
    },
    {
      title: "Greedy Scheduler",
      icon: Clock,
      description: "Makes locally optimal choices at each step to find a globally optimal solution for scheduling.",
      usage: "Sequences deliveries based on deadlines and priorities",
      complexity: "O(n log n)",
      impact: "Ensures on-time deliveries and customer satisfaction",
      color: "bg-amber-500"
    },
    {
      title: "0/1 Knapsack",
      icon: Package,
      description: "Selects items to maximize value while respecting weight constraints using dynamic programming.",
      usage: "Selects optimal orders based on vehicle capacity",
      complexity: "O(n × W)",
      impact: "Maximizes profit per delivery route",
      color: "bg-green-500"
    }
  ];

  // Calculate aggregate metrics from history
  const totalDistanceSaved = optimizationHistory.reduce((sum, opt) => {
    const saved = (opt.totalDistance || 0) - (opt.roadDistance || 0);
    return sum + (saved > 0 ? saved : 0);
  }, 0);

  const totalFuelSaved = optimizationHistory.reduce((sum, opt) => 
    sum + (opt.impact?.fuelSaved || 0), 0);
  
  const totalTimeSaved = optimizationHistory.reduce((sum, opt) => 
    sum + (opt.impact?.timeSaved || 0), 0);

  const avgEfficiency = optimizationHistory.length > 0
    ? (optimizationHistory.reduce((sum, opt) => {
        const saved = (opt.totalDistance || 0) - (opt.roadDistance || 0);
        const pct = opt.totalDistance > 0 ? (saved / opt.totalDistance) * 100 : 0;
        return sum + pct;
      }, 0) / optimizationHistory.length).toFixed(1)
    : 0;

  return (
    <motion.div
      {...fadeIn}
      className="space-y-8 max-w-7xl mx-auto"
    >
      {/* Header */}
      <div>
        <h2 className="text-2xl font-display font-bold text-gray-900">Analytics & Insights</h2>
        <p className="text-gray-500 mt-1">Understanding the algorithms and their impact on your deliveries</p>
      </div>

      {/* Algorithm Insights Section */}
      <section>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <GitBranch className="w-5 h-5 text-primary" />
          Algorithm Insights
        </h3>
        <motion.div 
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {algorithms.map((algo) => (
            <AlgorithmCard key={algo.title} {...algo} />
          ))}
        </motion.div>
      </section>

      {/* Optimization Flow Section */}
      <section className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
          <Zap className="w-5 h-5 text-secondary" />
          Optimization Process Flow
        </h3>
        <div className="max-w-2xl">
          <FlowStep 
            number={1}
            title="Order Selection (Knapsack)"
            description="Selects the most profitable combination of orders that fit within vehicle capacity constraints."
            icon={Package}
          />
          <FlowStep 
            number={2}
            title="Distance Matrix (Floyd-Warshall)"
            description="Pre-computes shortest distances between all locations for rapid route evaluation."
            icon={Layers}
          />
          <FlowStep 
            title="Route Optimization (Dijkstra)"
            description="Determines the shortest path between consecutive stops in the delivery sequence."
            icon={Route}
            number={3}
          />
          <FlowStep 
            number={4}
            title="Delivery Scheduling (Greedy)"
            description="Sequences deliveries based on deadlines, ensuring time-sensitive orders are prioritized."
            icon={Clock}
            isLast
          />
        </div>
      </section>

      {/* Performance Impact Section */}
      <section>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-blue-500" />
          Performance Impact
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard 
            title="Total Optimizations"
            value={optimizationHistory.length}
            unit="routes"
            icon={CheckCircle}
            color="bg-blue-500"
            description="Routes optimized to date"
          />
          <MetricCard 
            title="Distance Saved"
            value={totalDistanceSaved.toFixed(1)}
            unit="km"
            icon={Route}
            color="bg-green-500"
            description="Total distance reduction"
          />
          <MetricCard 
            title="Fuel Saved"
            value={totalFuelSaved.toFixed(1)}
            unit="liters"
            icon={Fuel}
            color="bg-amber-500"
            description="Estimated fuel savings"
          />
          <MetricCard 
            title="Time Saved"
            value={totalTimeSaved}
            unit="minutes"
            icon={Clock}
            color="bg-purple-500"
            description="Total time reduction"
          />
        </div>
        
        {avgEfficiency > 0 && (
          <div className="mt-4 p-4 bg-green-50 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-semibold text-green-800">Average Efficiency Improvement</span>
                <p className="text-sm text-green-600">Across all optimization runs</p>
              </div>
            </div>
            <span className="text-2xl font-bold text-green-700">+{avgEfficiency}%</span>
          </div>
        )}
      </section>

      {/* Optimization History */}
      {optimizationHistory.length > 0 && (
        <section className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Optimization History</h3>
          <div className="space-y-3">
            {optimizationHistory.slice(0, 5).map((opt) => (
              <div key={opt._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div>
                  <p className="font-medium text-gray-900">{opt.name}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(opt.createdAt).toLocaleDateString()} • {opt.selectedOrders?.length} orders
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{opt.roadDistance?.toFixed(1)} km</p>
                  <p className="text-sm text-gray-500">{formatCurrency(opt.totalProfit)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </motion.div>
  );
};

export default AnalyticsPage;
