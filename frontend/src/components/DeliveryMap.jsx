import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion } from 'framer-motion';
import { MapPin, Navigation, Layers } from 'lucide-react';
import { cn, formatDistance } from '../lib/utils';

// Fix Leaflet default icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const DeliveryMap = ({ mapData }) => {
    const mapRef = useRef(null);
    const markersRef = useRef({});
    const routeRef = useRef(null);
    const animationRef = useRef(null);

    useEffect(() => {
        if (!mapRef.current) {
            mapRef.current = L.map('map').setView([18.5204, 73.8567], 11);
            L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; CartoDB',
                subdomains: 'abcd',
                maxZoom: 19
            }).addTo(mapRef.current);
        }

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
            }
        };
    }, []);

    useEffect(() => {
        if (!mapRef.current) return;

        Object.values(markersRef.current).forEach(marker => marker.remove());
        markersRef.current = {};

        if (routeRef.current) {
            routeRef.current.remove();
            routeRef.current = null;
        }
        if (animationRef.current) {
            cancelAnimationFrame(animationRef.current);
            animationRef.current = null;
        }

        if (!mapData || !mapData.locations) return;

        let pickupCount = 0;
        let deliveryCount = 0;
        
        mapData.locations.forEach((loc, idx) => {
            const isPickup = loc.type === 'source';
            const count = isPickup ? ++pickupCount : ++deliveryCount;
            
            const icon = L.divIcon({
                className: 'custom-marker',
                html: `
                    <div style="
                        background: ${isPickup ? '#10b981' : '#ef4444'};
                        width: 32px;
                        height: 32px;
                        border-radius: 50%;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        color: white;
                        font-weight: bold;
                        border: 3px solid white;
                        box-shadow: 0 3px 10px rgba(0,0,0,0.2);
                        font-size: 10px;
                        line-height: 1;
                    ">
                        <span style="font-size: 12px;">${isPickup ? 'P' : 'D'}</span>
                        <span style="font-size: 8px;">${count}</span>
                    </div>
                `,
                iconSize: [32, 32],
                iconAnchor: [16, 16],
                popupAnchor: [0, -20]
            });

            const marker = L.marker([loc.lat, loc.lng], { icon })
                .addTo(mapRef.current)
                .bindPopup(`
                    <div style="font-family: Inter, sans-serif; min-width: 200px;">
                        <div style="background: ${isPickup ? '#10b981' : '#ef4444'}; color: white; padding: 8px 12px; margin: -12px -12px 10px -12px; border-radius: 4px 4px 0 0; font-weight: 600;">
                            ${isPickup ? 'Pickup' : 'Delivery'} #${count}
                        </div>
                        <div style="font-weight: 600; margin-bottom: 4px;">${loc.orderNumber}</div>
                        <div style="color: #666; font-size: 13px; line-height: 1.4;">${loc.address}</div>
                    </div>
                `);

            markersRef.current[`${loc.type}_${idx}`] = marker;
        });

        const isRoadRoute = mapData.roadRouteInfo && !mapData.roadRouteInfo.isFallback;
        
        if (mapData.route && mapData.route.length > 1) {
            routeRef.current = L.polyline(mapData.route, {
                color: isRoadRoute ? '#2563eb' : '#3b82f6',
                weight: isRoadRoute ? 5 : 4,
                opacity: 0.9,
                lineJoin: 'round',
                dashArray: isRoadRoute ? null : '10, 8',
                lineCap: 'round'
            }).addTo(mapRef.current);

            if (isRoadRoute) {
                let offset = 0;
                const animate = () => {
                    if (routeRef.current) {
                        offset = (offset + 1) % 20;
                        routeRef.current.setStyle({ dashArray: `${10 + offset}, ${20 - offset}` });
                        animationRef.current = requestAnimationFrame(animate);
                    }
                };
                animate();
            }
        }

        if (mapData.bounds && mapData.locations.length > 0) {
            const bounds = L.latLngBounds(mapData.locations.map(l => [l.lat, l.lng]));
            mapRef.current.fitBounds(bounds, { padding: [60, 60], maxZoom: 15 });
        }

    }, [mapData]);

    const isRoadRoute = mapData?.roadRouteInfo && !mapData.roadRouteInfo.isFallback;
    const routeDistance = mapData?.roadRouteInfo?.distance || '0.00';
    const routeDuration = mapData?.roadRouteInfo?.duration || 0;

    return (
        <div className="card overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-gray-900">Route Map</h3>
                        <p className="text-sm text-gray-500">Optimized delivery path</p>
                    </div>
                </div>
                
                {mapData?.roadRouteInfo && (
                    <div className={cn(
                        "px-3 py-1.5 rounded-full text-sm font-medium",
                        isRoadRoute 
                            ? "bg-green-100 text-green-700" 
                            : "bg-amber-100 text-amber-700"
                    )}>
                        {isRoadRoute ? '🛣️ Road Route' : '📏 Direct Route'}
                    </div>
                )}
            </div>

            {/* Map Container */}
            <div className="relative">
                <div id="map" className="h-[400px] w-full" />
                
                {/* Floating Controls */}
                <div className="absolute top-4 right-4 flex flex-col gap-2">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => mapRef.current?.zoomIn()}
                        className="w-10 h-10 bg-white rounded-lg shadow-lg flex items-center justify-center hover:bg-gray-50"
                    >
                        <span className="text-xl font-bold text-gray-600">+</span>
                    </motion.button>
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => mapRef.current?.zoomOut()}
                        className="w-10 h-10 bg-white rounded-lg shadow-lg flex items-center justify-center hover:bg-gray-50"
                    >
                        <span className="text-xl font-bold text-gray-600">−</span>
                    </motion.button>
                </div>
            </div>

            {/* Stats Bar */}
            {mapData?.roadRouteInfo && (
                <div className="grid grid-cols-3 divide-x divide-gray-100 border-t border-gray-100">
                    <div className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2 text-gray-500 mb-1">
                            <Navigation className="w-4 h-4" />
                            <span className="text-xs font-medium uppercase">Distance</span>
                        </div>
                        <p className="text-xl font-bold text-gray-900">{formatDistance(routeDistance)}</p>
                    </div>
                    <div className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2 text-gray-500 mb-1">
                            <Layers className="w-4 h-4" />
                            <span className="text-xs font-medium uppercase">Duration</span>
                        </div>
                        <p className="text-xl font-bold text-gray-900">{routeDuration} min</p>
                    </div>
                    <div className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2 text-gray-500 mb-1">
                            <MapPin className="w-4 h-4" />
                            <span className="text-xs font-medium uppercase">Stops</span>
                        </div>
                        <p className="text-xl font-bold text-gray-900">{mapData.locations?.length || 0}</p>
                    </div>
                </div>
            )}

            {/* Legend */}
            <div className="p-4 bg-gray-50 border-t border-gray-100">
                <div className="flex flex-wrap gap-6">
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center text-white text-xs font-bold border-2 border-white shadow">P</div>
                        <span className="text-sm text-gray-600">Pickup Points</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-red-500 flex items-center justify-center text-white text-xs font-bold border-2 border-white shadow">D</div>
                        <span className="text-sm text-gray-600">Delivery Points</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-1 bg-blue-500 rounded"></div>
                        <span className="text-sm text-gray-600">Optimal Route</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DeliveryMap;
