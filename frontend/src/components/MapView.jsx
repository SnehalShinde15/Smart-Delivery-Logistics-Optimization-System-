import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, 
  Navigation, 
  Layers, 
  ArrowRight,
  Package,
  CheckCircle,
  Clock,
  Route,
  ChevronRight,
  ChevronLeft,
  Info,
  Play,
  RotateCcw,
  Loader2
} from 'lucide-react';
import { cn, formatDistance, formatCurrency } from '../lib/utils';

// Fix Leaflet default icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Fetch road route from OSRM
const fetchRoadRoute = async (from, to) => {
    try {
        const url = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
            // OSRM returns coordinates as [lng, lat], Leaflet needs [lat, lng]
            return data.routes[0].geometry.coordinates.map(coord => [coord[1], coord[0]]);
        }
        return null;
    } catch (error) {
        console.error('Error fetching road route:', error);
        return null;
    }
};

const MapView = ({ currentOptimization }) => {
    const mapRef = useRef(null);
    const markersRef = useRef([]);
    const routeLinesRef = useRef([]);
    const [selectedStep, setSelectedStep] = useState(null);
    const [activeStep, setActiveStep] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [roadRoutes, setRoadRoutes] = useState([]);
    const [loadingRoutes, setLoadingRoutes] = useState(false);

    const mapData = currentOptimization?.mapData;
    const sequence = currentOptimization?.optimizedSequence || [];

    // Build complete route points from sequence
    const routePoints = sequence.map((step, index) => ({
        ...step,
        sequenceNumber: index + 1,
        lat: step.coordinates?.lat || step.lat,
        lng: step.coordinates?.lng || step.lng,
    }));

    // Fetch road routes between consecutive points
    useEffect(() => {
        const fetchAllRoutes = async () => {
            if (routePoints.length < 2) return;
            
            setLoadingRoutes(true);
            const routes = [];
            
            for (let i = 0; i < routePoints.length - 1; i++) {
                const from = routePoints[i];
                const to = routePoints[i + 1];
                
                // Check cache first
                const cacheKey = `${from.lat},${from.lng}-${to.lat},${to.lng}`;
                const cached = sessionStorage.getItem(cacheKey);
                
                if (cached) {
                    routes.push(JSON.parse(cached));
                } else {
                    const route = await fetchRoadRoute(from, to);
                    if (route) {
                        sessionStorage.setItem(cacheKey, JSON.stringify(route));
                        routes.push(route);
                    } else {
                        // Fallback to straight line
                        routes.push([[from.lat, from.lng], [to.lat, to.lng]]);
                    }
                }
            }
            
            setRoadRoutes(routes);
            setLoadingRoutes(false);
        };
        
        fetchAllRoutes();
    }, [currentOptimization]);

    useEffect(() => {
        if (!mapRef.current) {
            mapRef.current = L.map('route-map').setView([18.5204, 73.8567], 11);
            L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; CartoDB',
                subdomains: 'abcd',
                maxZoom: 19
            }).addTo(mapRef.current);
        }

        return () => {
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
            }
        };
    }, []);

    useEffect(() => {
        if (!mapRef.current || !currentOptimization) return;

        // Clear existing markers and route
        markersRef.current.forEach(marker => marker.remove());
        markersRef.current = [];
        routeLinesRef.current.forEach(line => line.remove());
        routeLinesRef.current = [];

        // Add numbered markers for each step
        routePoints.forEach((point, index) => {
            const isPickup = point.type === 'pickup';
            const isActive = index === activeStep;
            
            const icon = L.divIcon({
                className: 'custom-marker',
                html: `
                    <div style="
                        background: ${isPickup ? '#10b981' : '#ef4444'};
                        width: ${isActive ? '44px' : '36px'};
                        height: ${isActive ? '44px' : '36px'};
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        color: white;
                        font-weight: bold;
                        border: ${isActive ? '4px solid #3b82f6' : '3px solid white'};
                        box-shadow: 0 4px 15px rgba(0,0,0,0.3);
                        font-size: 14px;
                        transition: all 0.3s ease;
                        cursor: pointer;
                    ">
                        ${index + 1}
                    </div>
                `,
                iconSize: [isActive ? 44 : 36, isActive ? 44 : 36],
                iconAnchor: [isActive ? 22 : 18, isActive ? 22 : 18],
            });

            const marker = L.marker([point.lat, point.lng], { icon })
                .addTo(mapRef.current)
                .bindPopup(`
                    <div style="font-family: Inter, sans-serif; min-width: 220px;">
                        <div style="background: ${isPickup ? '#10b981' : '#ef4444'}; color: white; padding: 10px 14px; margin: -12px -12px 12px -12px; border-radius: 8px 8px 0 0; font-weight: 600; display: flex; align-items: center; gap: 8px;">
                            <span style="font-size: 16px;">${index + 1}</span>
                            <span>${isPickup ? 'Pickup' : 'Delivery'}</span>
                        </div>
                        <div style="font-weight: 600; margin-bottom: 6px; color: #1f2937;">${point.orderNumber || 'Order'}</div>
                        <div style="color: #6b7280; font-size: 13px; line-height: 1.5;">${point.address}</div>
                        ${index > 0 ? `<div style="margin-top: 10px; padding-top: 10px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #6b7280;">Step ${index + 1} of ${routePoints.length}</div>` : ''}
                    </div>
                `);

            marker.on('click', () => {
                setSelectedStep(index);
                setActiveStep(index);
            });

            markersRef.current.push(marker);
        });

        // Draw route line
        if (routePoints.length > 1) {
            const latLngs = routePoints.map(p => [p.lat, p.lng]);
            // Draw road-based routes between consecutive points
            if (roadRoutes.length > 0) {
                roadRoutes.forEach((routeCoords, index) => {
                    const isActiveSegment = index === activeStep;
                    const isPastSegment = index < activeStep;
                    
                    const routeLine = L.polyline(routeCoords, {
                        color: isActiveSegment ? '#2563eb' : (isPastSegment ? '#60a5fa' : '#93c5fd'),
                        weight: isActiveSegment ? 6 : 5,
                        opacity: isActiveSegment ? 1 : (isPastSegment ? 0.8 : 0.6),
                        lineJoin: 'round',
                        lineCap: 'round',
                        className: 'road-route-segment'
                    }).addTo(mapRef.current);
                    
                    routeLinesRef.current.push(routeLine);
                    
                    // Add arrow at the end of each segment to show direction
                    if (routeCoords.length >= 2) {
                        const lastPoint = routeCoords[routeCoords.length - 1];
                        const secondLastPoint = routeCoords[Math.max(0, routeCoords.length - 3)];
                        
                        // Calculate angle for arrow
                        const angle = Math.atan2(
                            lastPoint[1] - secondLastPoint[1], 
                            lastPoint[0] - secondLastPoint[0]
                        ) * 180 / Math.PI;
                        
                        const arrowIcon = L.divIcon({
                            className: 'route-arrow',
                            html: `<div style="
                                width: 0; 
                                height: 0; 
                                border-left: 6px solid transparent;
                                border-right: 6px solid transparent;
                                border-bottom: 10px solid ${isActiveSegment ? '#2563eb' : '#3b82f6'};
                                transform: rotate(${angle - 90}deg);
                                filter: drop-shadow(0 2px 2px rgba(0,0,0,0.2));
                            "></div>`,
                            iconSize: [12, 10],
                            iconAnchor: [6, 5]
                        });
                        
                        const arrowMarker = L.marker(lastPoint, { 
                            icon: arrowIcon, 
                            interactive: false,
                            zIndexOffset: -100
                        }).addTo(mapRef.current);
                        
                        routeLinesRef.current.push(arrowMarker);
                    }
                });
            } else {
                // Fallback: draw straight lines while loading
                const latLngs = routePoints.map(p => [p.lat, p.lng]);
                const fallbackLine = L.polyline(latLngs, {
                    color: '#93c5fd',
                    weight: 4,
                    opacity: 0.6,
                    dashArray: '10, 10'
                }).addTo(mapRef.current);
                routeLinesRef.current.push(fallbackLine);
            }
        }

        // Fit bounds to include all route points and road paths
        if (routePoints.length > 0) {
            const allPoints = [];
            routePoints.forEach(p => allPoints.push([p.lat, p.lng]));
            
            // Include all road route coordinates in bounds
            roadRoutes.forEach(route => {
                route.forEach(coord => allPoints.push(coord));
            });
            
            if (allPoints.length > 0) {
                const bounds = L.latLngBounds(allPoints);
                mapRef.current.fitBounds(bounds, { padding: [80, 80], maxZoom: 14 });
            }
        }

    }, [currentOptimization, activeStep, roadRoutes]);

    // Auto-play simulation
    useEffect(() => {
        let interval;
        if (isPlaying) {
            interval = setInterval(() => {
                setActiveStep(prev => {
                    if (prev >= routePoints.length - 1) {
                        setIsPlaying(false);
                        return prev;
                    }
                    return prev + 1;
                });
            }, 1500);
        }
        return () => clearInterval(interval);
    }, [isPlaying, routePoints.length]);

    if (!currentOptimization) {
        return (
            <div className="card p-8 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <MapPin className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">No Active Route</h3>
                <p className="text-gray-500">Run an optimization to see the delivery route on the map</p>
            </div>
        );
    }

    const currentStep = routePoints[activeStep];
    const nextStep = routePoints[activeStep + 1];

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Map Section */}
            <div className="lg:col-span-2 space-y-4">
                {/* Route Summary Header */}
                <div className="card p-4">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div>
                            <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2">
                                <Navigation className="w-5 h-5 text-primary" />
                                Optimized Delivery Route
                            </h3>
                            <p className="text-sm text-gray-500">{currentOptimization.name}</p>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="text-center px-4 py-2 bg-blue-50 rounded-lg">
                                <span className="text-xs text-gray-500 block">Total Distance</span>
                                <span className="font-bold text-blue-600">{currentOptimization.roadDistance?.toFixed(1)} km</span>
                            </div>
                            <div className="text-center px-4 py-2 bg-green-50 rounded-lg">
                                <span className="text-xs text-gray-500 block">Est. Time</span>
                                <span className="font-bold text-green-600">{currentOptimization.estimatedTime} min</span>
                            </div>
                            <div className="text-center px-4 py-2 bg-purple-50 rounded-lg">
                                <span className="text-xs text-gray-500 block">Stops</span>
                                <span className="font-bold text-purple-600">{routePoints.length}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Map Container */}
                <div className="card overflow-hidden">
                    <div className="relative">
                        <div id="route-map" className="h-[500px] w-full" />
                        
                        {/* Loading Indicator */}
                        {loadingRoutes && (
                            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50">
                                <div className="text-center">
                                    <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto mb-3" />
                                    <p className="text-gray-600 font-medium">Loading road routes...</p>
                                    <p className="text-sm text-gray-400 mt-1">Fetching real navigation data from OSRM</p>
                                </div>
                            </div>
                        )}
                        
                        {/* Road Route Badge */}
                        {!loadingRoutes && roadRoutes.length > 0 && (
                            <div className="absolute top-4 left-4 bg-white rounded-lg shadow-lg px-3 py-2 flex items-center gap-2">
                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                <span className="text-sm font-medium text-gray-700">Real Road Routes</span>
                            </div>
                        )}
                        
                        {/* Legend */}
                        <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg p-3 space-y-2">
                            <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center text-white text-xs font-bold">P</div>
                                <span className="text-xs text-gray-600">Pickup</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-red-500 flex items-center justify-center text-white text-xs font-bold">D</div>
                                <span className="text-xs text-gray-600">Delivery</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-6 h-1 bg-blue-500 rounded"></div>
                                <span className="text-xs text-gray-600">Route</span>
                            </div>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="p-4 border-t border-gray-100">
                        <div className="flex items-center justify-between text-sm mb-2">
                            <span className="text-gray-500">Route Progress</span>
                            <span className="font-medium text-gray-900">Step {activeStep + 1} of {routePoints.length}</span>
                        </div>
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden mb-4">
                            <motion.div 
                                className="h-full bg-primary"
                                initial={{ width: 0 }}
                                animate={{ width: `${((activeStep + 1) / routePoints.length) * 100}%` }}
                                transition={{ duration: 0.3 }}
                            />
                        </div>
                        
                        {/* Playback Controls - Below Map */}
                        <div className="flex items-center justify-center gap-3 pt-2 border-t border-gray-100">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setActiveStep(Math.max(0, activeStep - 1))}
                                disabled={activeStep === 0}
                                className="p-2.5 hover:bg-gray-100 rounded-full disabled:opacity-30 transition-colors"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </motion.button>
                            
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setIsPlaying(!isPlaying)}
                                className="p-3.5 bg-primary text-white rounded-full hover:bg-primary-dark shadow-md"
                            >
                                {isPlaying ? (
                                    <div className="w-5 h-5 flex items-center justify-center">
                                        <div className="w-2 h-4 border-l-2 border-r-2 border-white" />
                                    </div>
                                ) : (
                                    <Play className="w-5 h-5 ml-0.5" />
                                )}
                            </motion.button>
                            
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setActiveStep(Math.min(routePoints.length - 1, activeStep + 1))}
                                disabled={activeStep === routePoints.length - 1}
                                className="p-2.5 hover:bg-gray-100 rounded-full disabled:opacity-30 transition-colors"
                            >
                                <ChevronRight className="w-5 h-5" />
                            </motion.button>
                            
                            <div className="w-px h-6 bg-gray-300 mx-1"></div>
                            
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => { setActiveStep(0); setIsPlaying(false); }}
                                className="p-2.5 hover:bg-gray-100 rounded-full text-gray-600"
                                title="Reset"
                            >
                                <RotateCcw className="w-4 h-4" />
                            </motion.button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Route Details Panel */}
            <div className="space-y-4">
                {/* Current Step Card */}
                <AnimatePresence mode="wait">
                    {currentStep && (
                        <motion.div
                            key={activeStep}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="card p-5 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20"
                        >
                            <div className="flex items-center gap-3 mb-4">
                                <div className={cn(
                                    "w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg",
                                    currentStep.type === 'pickup' ? 'bg-green-500' : 'bg-red-500'
                                )}>
                                    {activeStep + 1}
                                </div>
                                <div>
                                    <span className={cn(
                                        "text-xs font-semibold uppercase px-2 py-0.5 rounded-full",
                                        currentStep.type === 'pickup' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                    )}>
                                        {currentStep.type === 'pickup' ? 'Pickup' : 'Delivery'}
                                    </span>
                                    <p className="font-semibold text-gray-900">Current Step</p>
                                </div>
                            </div>
                            
                            <div className="space-y-3">
                                <div>
                                    <span className="text-xs text-gray-500 uppercase">Order</span>
                                    <p className="font-medium text-gray-900">{currentStep.orderNumber || 'Order'}</p>
                                </div>
                                <div>
                                    <span className="text-xs text-gray-500 uppercase">Address</span>
                                    <p className="text-sm text-gray-700">{currentStep.address}</p>
                                </div>
                                {nextStep && (
                                    <div className="pt-3 border-t border-gray-200">
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <span>Next:</span>
                                            <span className={cn(
                                                "px-2 py-0.5 rounded text-xs font-medium",
                                                nextStep.type === 'pickup' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                            )}>
                                                {nextStep.type === 'pickup' ? 'Pickup' : 'Delivery'}
                                            </span>
                                            <span className="text-gray-500 truncate">{nextStep.address}</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Step-by-Step List */}
                <div className="card overflow-hidden">
                    <div className="p-4 border-b border-gray-100">
                        <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                            <Route className="w-4 h-4 text-primary" />
                            Delivery Sequence
                        </h4>
                    </div>
                    <div className="max-h-[400px] overflow-y-auto">
                        {routePoints.map((step, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: index * 0.05 }}
                                onClick={() => {
                                    setActiveStep(index);
                                    setSelectedStep(index);
                                }}
                                className={cn(
                                    "p-4 border-b border-gray-100 cursor-pointer transition-colors",
                                    activeStep === index ? 'bg-blue-50 border-l-4 border-l-primary' : 'hover:bg-gray-50 border-l-4 border-l-transparent'
                                )}
                            >
                                <div className="flex items-start gap-3">
                                    <div className={cn(
                                        "w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0",
                                        step.type === 'pickup' ? 'bg-green-500' : 'bg-red-500',
                                        activeStep === index && 'ring-2 ring-offset-2 ring-primary'
                                    )}>
                                        {index + 1}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className={cn(
                                                "text-xs font-medium px-2 py-0.5 rounded-full",
                                                step.type === 'pickup' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                            )}>
                                                {step.type === 'pickup' ? 'Pickup' : 'Drop'}
                                            </span>
                                            <span className="text-xs text-gray-400">#{step.sequence}</span>
                                        </div>
                                        <p className="text-sm font-medium text-gray-900 truncate">{step.address}</p>
                                        {index < routePoints.length - 1 && (
                                            <div className="flex items-center gap-1 mt-2 text-xs text-gray-500">
                                                <ArrowRight className="w-3 h-3" />
                                                <span>To next stop</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="card p-4 text-center">
                        <Package className="w-5 h-5 text-primary mx-auto mb-2" />
                        <span className="text-2xl font-bold text-gray-900">{currentOptimization.selectedOrders?.length}</span>
                        <span className="text-xs text-gray-500 block">Orders</span>
                    </div>
                    <div className="card p-4 text-center">
                        <Clock className="w-5 h-5 text-green-500 mx-auto mb-2" />
                        <span className="text-2xl font-bold text-gray-900">{currentOptimization.estimatedTime}</span>
                        <span className="text-xs text-gray-500 block">Minutes</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MapView;
