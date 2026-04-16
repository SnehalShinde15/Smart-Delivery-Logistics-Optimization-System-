import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Package, 
  Map, 
  Zap,
  BarChart3,
  Truck,
  Menu,
  TrendingUp,
  DollarSign,
  Route,
  CheckCircle,
  Plus,
  ChevronRight
} from 'lucide-react';
import { cn, formatCurrency } from './lib/utils';
import { fadeIn, staggerContainer, staggerItem, cardHover } from './lib/animations';
import api from './services/api';
import optimizationService from './services/optimizationService';

// Components
import Sidebar from './components/layout/Sidebar';
import DeliveryMap from './components/DeliveryMap';
import MapView from './components/MapView';
import ResultsPanel from './components/ResultsPanel';
import OptimizePage from './components/OptimizePage';
import AnalyticsPage from './components/AnalyticsPage';
import OrderForm from './components/OrderForm';
import { ToastContainer } from './components/ui/Toast';

// Stat Card Component
const StatCard = ({ title, value, icon: Icon, trend, color = 'primary', delay = 0 }) => {
  const colorClasses = {
    primary: 'from-primary/20 to-primary/5 text-primary',
    secondary: 'from-secondary/20 to-secondary/5 text-secondary',
    blue: 'from-blue-500/20 to-blue-500/5 text-blue-500',
    green: 'from-green-500/20 to-green-500/5 text-green-500',
  };

  return (
    <motion.div
      variants={staggerItem}
      whileHover={cardHover}
      className="card card-hover p-6"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">{value}</h3>
          {trend && (
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <span className="text-sm font-medium text-green-600">{trend}</span>
            </div>
          )}
        </div>
        <div className={cn("w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center", colorClasses[color])}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </motion.div>
  );
};

// Order Card Component
const OrderCard = ({ order, isSelected, onToggle, onDelete, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ scale: 1.01 }}
      className={cn(
        "group relative p-4 rounded-xl border-2 transition-all cursor-pointer",
        isSelected 
          ? "border-primary bg-primary/5" 
          : "border-gray-100 bg-white hover:border-gray-200"
      )}
      onClick={() => onToggle(order._id)}
    >
      <div className="flex items-start gap-4">
        <div className={cn(
          "w-5 h-5 rounded border-2 flex items-center justify-center transition-colors",
          isSelected ? "border-primary bg-primary" : "border-gray-300"
        )}>
          {isSelected && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-2.5 h-2.5 bg-white rounded-sm" />}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-gray-900">{order.orderNumber}</span>
            <span className="px-2 py-0.5 text-xs font-medium bg-gray-100 text-gray-600 rounded-full">
              {order.weight}kg
            </span>
          </div>
          
          <div className="space-y-1 text-sm">
            <div className="flex items-center gap-2 text-gray-600">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span className="truncate">{order.source?.address}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <div className="w-2 h-2 rounded-full bg-red-500" />
              <span className="truncate">{order.destination?.address}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4 mt-3">
            <span className="text-sm font-medium text-primary">{formatCurrency(order.profit)}</span>
            <span className="text-sm text-gray-400">{order.distance?.toFixed(1)} km</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// Main App Component
function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [orders, setOrders] = useState([]);
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [currentOptimization, setCurrentOptimization] = useState(null);
  const [optimizationHistory, setOptimizationHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mapData, setMapData] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [showAddOrderModal, setShowAddOrderModal] = useState(false);

  // Load orders and latest optimization on mount
  useEffect(() => {
    fetchOrders();
    fetchLatestOptimization();
    fetchOptimizationHistory();
  }, []);

  const addToast = (message, type = 'info', duration = 5000) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type, duration }]);
    return id;
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const fetchOrders = async () => {
    try {
      const response = await api.get('/orders');
      setOrders(response.data.orders);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
      addToast('Failed to load orders', 'error');
    }
  };

  const fetchLatestOptimization = async () => {
    try {
      const data = await optimizationService.getLatest();
      if (data.optimization) {
        setCurrentOptimization(data.optimization);
        setMapData(data.optimization.mapData);
      }
    } catch (error) {
      console.error('Failed to fetch latest optimization:', error);
    }
  };

  const fetchOptimizationHistory = async () => {
    try {
      const data = await optimizationService.getAll();
      setOptimizationHistory(data.optimizations || []);
    } catch (error) {
      console.error('Failed to fetch optimization history:', error);
    }
  };

  const handleToggleSelect = (orderId) => {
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

  const handleOptimizationComplete = useCallback((data) => {
    setCurrentOptimization(data.optimization);
    setMapData(data.mapData);
    fetchOptimizationHistory();
    addToast('Route optimization saved successfully!', 'success');
    
    // Switch to map view after optimization
    setTimeout(() => setActiveTab('map'), 1500);
  }, []);

  const handleAddOrder = async (orderData) => {
    console.log('Adding order:', orderData);
    try {
      const response = await api.post('/orders', orderData);
      console.log('Order added successfully:', response.data);
      
      // Add new order to the beginning of the list
      setOrders(prev => [response.data.order, ...prev]);
      
      // Close modal and show success
      setShowAddOrderModal(false);
      addToast('Order added successfully!', 'success');
    } catch (error) {
      console.error('Failed to add order:', error);
      console.error('Error response:', error.response?.data);
      addToast(error.response?.data?.message || 'Failed to add order', 'error');
    }
  };

  // Calculate stats
  const totalProfit = orders.reduce((sum, o) => sum + (o.profit || 0), 0);
  const totalDistance = orders.reduce((sum, o) => sum + (o.distance || 0), 0);

  return (
    <div className="min-h-screen bg-gray-50 flex overflow-hidden">
      {/* Sidebar - Always visible on desktop */}
      <div className="hidden lg:block w-[260px] flex-shrink-0">
        <Sidebar 
          isOpen={true}
          onClose={() => setSidebarOpen(false)}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />
      </div>
      
      {/* Mobile Sidebar */}
      <div className="lg:hidden">
        <Sidebar 
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />
      </div>
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Menu className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <p className="text-sm text-gray-500">Welcome back</p>
              <p className="font-medium text-gray-900">Admin Dashboard</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {currentOptimization && (
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-green-50 rounded-full">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span className="text-sm font-medium text-green-700">
                  Active Optimization
                </span>
              </div>
            )}
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center text-white font-semibold">
              A
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto p-4 lg:p-8">
          <AnimatePresence mode="wait">
            {/* Dashboard */}
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                {...fadeIn}
                className="space-y-8 max-w-7xl mx-auto"
              >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-display font-bold text-gray-900">Dashboard</h2>
                    <p className="text-gray-500 mt-1">Overview of your delivery operations</p>
                  </div>
                  <div className="flex gap-3">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setShowAddOrderModal(true)}
                      className="px-4 py-2 bg-white border-2 border-primary text-primary font-medium rounded-xl hover:bg-primary/5 transition-colors flex items-center gap-2"
                    >
                      <Plus className="w-5 h-5" />
                      Add Order
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setActiveTab('optimize')}
                      className="btn-primary flex items-center gap-2"
                    >
                      <Zap className="w-5 h-5" />
                      Optimize Routes
                    </motion.button>
                  </div>
                </div>

                {/* Stats Grid */}
                <motion.div 
                  variants={staggerContainer}
                  initial="initial"
                  animate="animate"
                  className="grid grid-cols-1 sm:grid-cols-3 gap-4"
                >
                  <StatCard 
                    title="Total Orders" 
                    value={orders.length} 
                    icon={Package} 
                    trend="+12%"
                    color="primary"
                  />
                  <StatCard 
                    title="Total Profit" 
                    value={formatCurrency(totalProfit)} 
                    icon={DollarSign} 
                    trend="+8%"
                    color="green"
                  />
                  <StatCard 
                    title="Total Distance" 
                    value={`${totalDistance.toFixed(1)} km`} 
                    icon={Route} 
                    color="blue"
                  />
                </motion.div>

                {/* Current Optimization */}
                {currentOptimization && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="card p-6"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-gray-900">Current Optimization</h3>
                        <p className="text-sm text-gray-500">{currentOptimization.name}</p>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setActiveTab('map')}
                        className="flex items-center gap-2 text-primary font-medium hover:underline"
                      >
                        View on Map
                        <ChevronRight className="w-4 h-4" />
                      </motion.button>
                    </div>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="p-4 bg-gray-50 rounded-xl">
                        <p className="text-sm text-gray-500">Orders</p>
                        <p className="text-xl font-bold text-gray-900">{currentOptimization.selectedOrders?.length}</p>
                      </div>
                      <div className="p-4 bg-gray-50 rounded-xl">
                        <p className="text-sm text-gray-500">Distance</p>
                        <p className="text-xl font-bold text-gray-900">{currentOptimization.roadDistance?.toFixed(1)} km</p>
                      </div>
                      <div className="p-4 bg-gray-50 rounded-xl">
                        <p className="text-sm text-gray-500">Time</p>
                        <p className="text-xl font-bold text-gray-900">{currentOptimization.estimatedTime} min</p>
                      </div>
                      <div className="p-4 bg-gray-50 rounded-xl">
                        <p className="text-sm text-gray-500">Profit</p>
                        <p className="text-xl font-bold text-green-600">{formatCurrency(currentOptimization.totalProfit)}</p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Recent Orders */}
                {orders.length > 0 && (
                  <div className="card p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-gray-900">Recent Orders</h3>
                      <button 
                        onClick={() => setActiveTab('orders')}
                        className="text-sm text-primary font-medium hover:underline flex items-center gap-1"
                      >
                        View All
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="space-y-3">
                      {orders.slice(0, 3).map((order, index) => (
                        <OrderCard
                          key={order._id}
                          order={order}
                          isSelected={selectedOrders.includes(order._id)}
                          onToggle={handleToggleSelect}
                          index={index}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* Orders */}
            {activeTab === 'orders' && (
              <motion.div
                key="orders"
                {...fadeIn}
                className="space-y-6 max-w-7xl mx-auto"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-display font-bold text-gray-900">Orders</h2>
                    <p className="text-gray-500 mt-1">Manage your delivery orders</p>
                  </div>
                  <div className="flex gap-3">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleSelectAll}
                      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-gray-700 font-medium transition-colors"
                    >
                      {selectedOrders.length === orders.length ? 'Deselect All' : 'Select All'}
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setActiveTab('optimize')}
                      disabled={selectedOrders.length === 0}
                      className="btn-primary flex items-center gap-2 disabled:opacity-50"
                    >
                      <Zap className="w-4 h-4" />
                      Optimize ({selectedOrders.length})
                    </motion.button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 space-y-3">
                    {orders.map((order, index) => (
                      <OrderCard
                        key={order._id}
                        order={order}
                        isSelected={selectedOrders.includes(order._id)}
                        onToggle={handleToggleSelect}
                        index={index}
                      />
                    ))}
                  </div>
                  
                  <div className="space-y-6">
                    {currentOptimization && (
                      <ResultsPanel result={{
                        summary: {
                          totalOrders: currentOptimization.selectedOrders?.length,
                          totalProfit: currentOptimization.totalProfit,
                          totalDistance: currentOptimization.totalDistance
                        },
                        algorithms: {},
                        impact: currentOptimization.impact
                      }} loading={false} />
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Map */}
            {activeTab === 'map' && (
              <motion.div
                key="map"
                {...fadeIn}
                className="max-w-7xl mx-auto"
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-display font-bold text-gray-900">Delivery Route</h2>
                    <p className="text-gray-500 mt-1">Step-by-step execution plan</p>
                  </div>
                  {currentOptimization && (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setActiveTab('optimize')}
                      className="btn-primary flex items-center gap-2"
                    >
                      <Zap className="w-4 h-4" />
                      Re-optimize
                    </motion.button>
                  )}
                </div>

                <MapView currentOptimization={currentOptimization} />
              </motion.div>
            )}

            {/* Optimize */}
            {activeTab === 'optimize' && (
              <motion.div
                key="optimize"
                {...fadeIn}
                className="max-w-7xl mx-auto"
              >
                <OptimizePage 
                  orders={orders} 
                  onOptimizationComplete={handleOptimizationComplete}
                />
              </motion.div>
            )}

            {/* Analytics */}
            {activeTab === 'analytics' && (
              <AnalyticsPage 
                currentOptimization={currentOptimization}
                optimizationHistory={optimizationHistory}
              />
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      {/* Add Order Modal */}
      <AnimatePresence>
        {showAddOrderModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setShowAddOrderModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900">Add New Order</h3>
                <button
                  onClick={() => setShowAddOrderModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <span className="text-gray-500 text-xl">&times;</span>
                </button>
              </div>
              <div className="p-6">
                <OrderForm onSubmit={handleAddOrder} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
