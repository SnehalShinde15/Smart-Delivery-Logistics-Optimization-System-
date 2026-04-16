const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const Order = require('./models/Order');
const Optimization = require('./models/Optimization');
const geocoder = require('./utils/geocoder');
const graphBuilder = require('./utils/graphBuilder');
const dijkstra = require('./services/dijkstra');
const floydWarshall = require('./services/floydWarshall');
const greedyScheduler = require('./services/greedyScheduler');
const knapsack = require('./services/knapsack');
const tspBranchBound = require('./services/tspBranchBound');
const osrmRouter = require('./services/osrmRouter');

const app = express();

// Debug logging
app.use((req, res, next) => {
    console.log(`${req.method} ${req.path} - Origin: ${req.headers.origin}`);
    next();
});

// CORS - Allow all origins for development
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: false
}));

// Handle OPTIONS preflight for all routes
app.options('*', (req, res) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.sendStatus(200);
});

app.use(express.json());

// Test endpoint
app.get('/api/test', (req, res) => {
    res.json({ message: 'Backend is working!', cors: 'enabled' });
});

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/delivery_optimizer')
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.error('MongoDB error:', err));

// ============ API ENDPOINTS ============

// Get all orders
app.get('/api/orders', async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        res.json({ success: true, orders });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Create order (with geocoding)
app.post('/api/orders', async (req, res) => {
    try {
        const { sourceAddress, destAddress, weight, profit, deadline } = req.body;
        
        // Geocode source and destination
        const sourceGeo = await geocoder.geocode(sourceAddress);
        const destGeo = await geocoder.geocode(destAddress);
        
        // Calculate distance
        const distance = geocoder.calculateDistance(
            sourceGeo.lat, sourceGeo.lng,
            destGeo.lat, destGeo.lng
        );
        
        const order = await Order.create({
            source: {
                address: sourceAddress,
                coordinates: { lat: sourceGeo.lat, lng: sourceGeo.lng },
                placeId: sourceGeo.displayName
            },
            destination: {
                address: destAddress,
                coordinates: { lat: destGeo.lat, lng: destGeo.lng },
                placeId: destGeo.displayName
            },
            weight: weight || 1,
            profit: profit || 50,
            deadline: deadline || new Date(Date.now() + 24 * 60 * 60 * 1000),
            distance: distance
        });
        
        res.json({ success: true, order });
    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({ 
            success: false, 
            message: error.message || 'Unknown error occurred'
        });
    }
});

// Delete order
app.delete('/api/orders/:id', async (req, res) => {
    try {
        await Order.findByIdAndDelete(req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============ OPTIMIZATION ENDPOINTS ============

// Get latest active optimization
app.get('/api/optimization/latest', async (req, res) => {
    try {
        const optimization = await Optimization.getLatestActive();
        if (!optimization) {
            return res.json({ success: true, optimization: null });
        }
        res.json({ success: true, optimization });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get optimization by ID
app.get('/api/optimization/:id', async (req, res) => {
    try {
        const optimization = await Optimization.findById(req.params.id)
            .populate('selectedOrders');
        if (!optimization) {
            return res.status(404).json({ success: false, message: 'Optimization not found' });
        }
        res.json({ success: true, optimization });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get all optimizations
app.get('/api/optimizations', async (req, res) => {
    try {
        const optimizations = await Optimization.find()
            .populate('selectedOrders', 'orderNumber source.address destination.address')
            .sort({ createdAt: -1 })
            .limit(20);
        res.json({ success: true, optimizations });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Delete optimization
app.delete('/api/optimization/:id', async (req, res) => {
    try {
        await Optimization.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Optimization deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============ OPTIMIZE ENDPOINT - RUNS ALL ALGORITHMS & SAVES RESULT ============

app.post('/api/optimize', async (req, res) => {
    try {
        const { orderIds, name } = req.body;
        const orders = await Order.find({ _id: { $in: orderIds } });
        
        if (orders.length === 0) {
            return res.status(400).json({ success: false, message: 'No orders selected' });
        }
        
        // 1. Build graph from orders
        graphBuilder.buildFromOrders(orders);
        
        // 2. Dijkstra - Find shortest path between first source and last destination
        const graph = graphBuilder.getGraph();
        const nodeIds = Object.keys(graph.nodes);
        let dijkstraResult = null;
        const dijkstraStartTime = Date.now();
        if (nodeIds.length >= 2) {
            dijkstraResult = dijkstra.findShortestPath(graph, nodeIds[0], nodeIds[nodeIds.length - 1]);
        } else {
            dijkstraResult = { path: [], distance: 0, message: 'Insufficient nodes' };
        }
        const dijkstraTime = Date.now() - dijkstraStartTime;
        
        // 3. Floyd-Warshall - All pairs shortest paths
        let floydResult;
        const floydStartTime = Date.now();
        if (nodeIds.length > 0) {
            floydResult = floydWarshall.computeAllPairsDistances(graph);
        } else {
            floydResult = { distanceMatrix: [], message: 'No nodes to process' };
        }
        const floydTime = Date.now() - floydStartTime;
        
        // 4. Greedy Scheduler - Schedule by deadline
        const greedyStartTime = Date.now();
        const greedyResult = greedyScheduler.scheduleByDeadline(orders);
        const greedyTime = Date.now() - greedyStartTime;
        
        // 5. Knapsack - Optimize profit with weight limit
        const knapsackStartTime = Date.now();
        const maxWeight = 100; // Default capacity
        const knapsackResult = knapsack.optimizeProfit(orders, maxWeight);
        const knapsackTime = Date.now() - knapsackStartTime;
        
        // 6. TSP - Find optimal route through all locations
        const locations = [];
        const optimizedSequence = [];
        let sequenceNum = 1;
        
        orders.forEach(order => {
            if (!order.source?.coordinates?.lat || !order.source?.coordinates?.lng) {
                console.warn(`Order ${order.orderNumber} missing source coordinates`);
                return;
            }
            if (!order.destination?.coordinates?.lat || !order.destination?.coordinates?.lng) {
                console.warn(`Order ${order.orderNumber} missing destination coordinates`);
                return;
            }
            
            locations.push({
                name: `Pickup ${order.orderNumber}`,
                lat: order.source.coordinates.lat,
                lng: order.source.coordinates.lng
            });
            locations.push({
                name: `Drop ${order.orderNumber}`,
                lat: order.destination.coordinates.lat,
                lng: order.destination.coordinates.lng
            });
            
            // Build optimized sequence
            optimizedSequence.push({
                orderId: order._id,
                sequence: sequenceNum++,
                type: 'pickup',
                address: order.source.address,
                coordinates: order.source.coordinates
            });
            optimizedSequence.push({
                orderId: order._id,
                sequence: sequenceNum++,
                type: 'delivery',
                address: order.destination.address,
                coordinates: order.destination.coordinates
            });
        });
        
        let tspResult = null;
        let roadRoute = null;
        const tspStartTime = Date.now();
        if (locations.length > 0) {
            tspResult = tspBranchBound.solveTSP(locations);
            
            // Get real road-following route from OSRM
            if (tspResult.route && tspResult.route.length > 0) {
                roadRoute = await osrmRouter.buildRoadRoute(tspResult.route);
            }
        } else {
            tspResult = { route: [], totalDistance: 0, message: 'No valid locations' };
        }
        const tspTime = Date.now() - tspStartTime;
        
        // Build route coordinates for map - use OSRM road route if available
        let routeCoordinates = [];
        if (roadRoute && roadRoute.geometry) {
            routeCoordinates = roadRoute.geometry.coordinates.map(coord => [coord[1], coord[0]]);
        } else if (tspResult.route) {
            tspResult.route.forEach(point => {
                routeCoordinates.push([point.lat, point.lng]);
            });
        }
        
        // Collect all unique locations for map markers
        const allLocations = [];
        orders.forEach(order => {
            if (order.source?.coordinates?.lat && order.source?.coordinates?.lng) {
                allLocations.push({
                    type: 'source',
                    orderNumber: order.orderNumber,
                    address: order.source.address,
                    lat: order.source.coordinates.lat,
                    lng: order.source.coordinates.lng
                });
            }
            if (order.destination?.coordinates?.lat && order.destination?.coordinates?.lng) {
                allLocations.push({
                    type: 'destination',
                    orderNumber: order.orderNumber,
                    address: order.destination.address,
                    lat: order.destination.coordinates.lat,
                    lng: order.destination.coordinates.lng
                });
            }
        });
        
        // Calculate totals
        const totalProfit = orders.reduce((sum, o) => sum + (o.profit || 0), 0);
        const totalDistance = orders.reduce((sum, o) => sum + (o.distance || 0), 0);
        const roadDistance = roadRoute ? (roadRoute.distance / 1000) : tspResult.totalDistance;
        const estimatedTime = roadRoute ? Math.round(roadRoute.duration / 60) : Math.round(tspResult.totalDistance * 2);
        
        // Calculate impact metrics
        const fuelSaved = roadRoute ? ((tspResult.totalDistance - roadDistance) * 0.08).toFixed(1) : '0.0';
        const timeSaved = roadRoute ? Math.round((tspResult.totalDistance * 2) - (roadRoute.duration / 60)) : 0;
        const co2Reduced = roadRoute ? ((tspResult.totalDistance - roadDistance) * 0.12).toFixed(1) : '0.0';
        
        // Deactivate all previous optimizations
        await Optimization.deactivateAll();
        
        // Create new optimization record
        const optimization = new Optimization({
            name: name || `Optimization ${new Date().toLocaleString()}`,
            selectedOrders: orderIds,
            optimizedSequence,
            totalDistance,
            roadDistance,
            estimatedTime,
            estimatedCost: totalDistance * 0.5, // Simple cost calculation
            totalProfit,
            routeGeometry: {
                type: 'LineString',
                coordinates: roadRoute ? roadRoute.geometry.coordinates : routeCoordinates.map(c => [c[1], c[0]])
            },
            algorithmsUsed: [
                { name: 'Dijkstra', description: 'Shortest path between nodes', result: dijkstraResult, executionTime: dijkstraTime },
                { name: 'Floyd-Warshall', description: 'All-pairs shortest paths', result: floydResult, executionTime: floydTime },
                { name: 'Greedy Scheduler', description: 'Deadline-based scheduling', result: greedyResult, executionTime: greedyTime },
                { name: 'Knapsack', description: 'Profit optimization with capacity', result: knapsackResult, executionTime: knapsackTime },
                { name: 'TSP', description: 'Optimal route sequencing', result: tspResult, executionTime: tspTime }
            ],
            impact: {
                fuelSaved: parseFloat(fuelSaved),
                timeSaved,
                co2Reduced: parseFloat(co2Reduced)
            },
            mapData: {
                locations: allLocations,
                route: routeCoordinates,
                bounds: allLocations.length > 0 ? {
                    north: Math.max(...allLocations.map(l => l.lat || 0)),
                    south: Math.min(...allLocations.map(l => l.lat || 0)),
                    east: Math.max(...allLocations.map(l => l.lng || 0)),
                    west: Math.min(...allLocations.map(l => l.lng || 0))
                } : null,
                roadRouteInfo: roadRoute ? {
                    distance: (roadRoute.distance / 1000).toFixed(2),
                    duration: Math.round(roadRoute.duration / 60),
                    isFallback: roadRoute.isFallback || false
                } : null
            },
            isActive: true
        });
        
        await optimization.save();
        
        // Populate selected orders for response
        await optimization.populate('selectedOrders');
        
        res.json({
            success: true,
            optimization: optimization,
            summary: {
                totalOrders: orders.length,
                totalDistance: totalDistance.toFixed(2),
                totalProfit,
                averageWeight: (orders.reduce((sum, o) => sum + (o.weight || 0), 0) / orders.length).toFixed(1)
            },
            algorithms: {
                dijkstra: dijkstraResult,
                floydWarshall: floydResult,
                greedyScheduler: greedyResult,
                knapsack: knapsackResult,
                tsp: {
                    ...tspResult,
                    roadDistance: roadDistance.toFixed(2),
                    roadDuration: estimatedTime,
                    isRoadRoute: !!roadRoute && !roadRoute.isFallback
                }
            },
            mapData: optimization.mapData,
            impact: optimization.impact
        });
        
    } catch (error) {
        console.error('Optimize error:', error);
        res.status(500).json({ 
            success: false, 
            message: error.message,
            stack: error.stack 
        });
    }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
