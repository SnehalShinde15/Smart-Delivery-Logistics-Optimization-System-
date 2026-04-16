const https = require('https');

/**
 * OSRM (Open Source Routing Machine) Service
 * Provides real road-following routes similar to Google Maps
 * Uses the free public OSRM demo server
 */
class OSRMRouter {
    constructor() {
        this.baseUrl = 'router.project-osrm.org';
    }

    /**
     * Get driving route between multiple waypoints
     * @param {Array} waypoints - Array of {lat, lng} objects in order
     * @returns {Promise<Object>} Route with geometry, distance, duration
     */
    async getRoute(waypoints) {
        if (!waypoints || waypoints.length < 2) {
            return null;
        }

        // Build coordinates string: lng,lat;lng,lat;...
        const coords = waypoints.map(wp => `${wp.lng},${wp.lat}`).join(';');
        const path = `/route/v1/driving/${coords}?overview=full&geometries=geojson&steps=true`;

        return new Promise((resolve, reject) => {
            const options = {
                hostname: this.baseUrl,
                path: path,
                method: 'GET',
                headers: {
                    'User-Agent': 'SmartDeliveryOptimizer/1.0'
                }
            };

            const req = https.request(options, (res) => {
                let data = '';
                res.on('data', (chunk) => data += chunk);
                res.on('end', () => {
                    try {
                        const response = JSON.parse(data);
                        if (response.code === 'Ok' && response.routes && response.routes.length > 0) {
                            const route = response.routes[0];
                            resolve({
                                geometry: route.geometry, // GeoJSON format
                                distance: route.distance, // meters
                                duration: route.duration, // seconds
                                waypoints: waypoints,
                                legs: route.legs
                            });
                        } else {
                            console.warn('OSRM returned no route, falling back to straight lines');
                            resolve(this.fallbackRoute(waypoints));
                        }
                    } catch (error) {
                        console.warn('OSRM parse error, falling back:', error.message);
                        resolve(this.fallbackRoute(waypoints));
                    }
                });
            });

            req.on('error', (error) => {
                console.warn('OSRM request failed, falling back:', error.message);
                resolve(this.fallbackRoute(waypoints));
            });

            // 5 second timeout
            req.setTimeout(5000, () => {
                console.warn('OSRM timeout, falling back to straight lines');
                req.destroy();
                resolve(this.fallbackRoute(waypoints));
            });

            req.end();
        });
    }

    /**
     * Fallback to straight-line routes when OSRM fails
     */
    fallbackRoute(waypoints) {
        const coordinates = waypoints.map(wp => [wp.lng, wp.lat]);
        
        // Calculate approximate distance
        let totalDistance = 0;
        for (let i = 0; i < waypoints.length - 1; i++) {
            totalDistance += this.haversineDistance(waypoints[i], waypoints[i + 1]);
        }

        return {
            geometry: {
                type: 'LineString',
                coordinates: coordinates
            },
            distance: totalDistance * 1000, // convert to meters
            duration: totalDistance * 60, // assume 60 seconds per km
            waypoints: waypoints,
            legs: [],
            isFallback: true
        };
    }

    /**
     * Calculate haversine distance between two points
     */
    haversineDistance(p1, p2) {
        const R = 6371; // Earth's radius in km
        const dLat = this.toRad(p2.lat - p1.lat);
        const dLng = this.toRad(p2.lng - p1.lng);
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.cos(this.toRad(p1.lat)) * Math.cos(this.toRad(p2.lat)) *
                  Math.sin(dLng / 2) * Math.sin(dLng / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    toRad(degrees) {
        return degrees * (Math.PI / 180);
    }

    /**
     * Build route from TSP result using OSRM
     * @param {Array} tspRoute - TSP route with lat/lng
     * @returns {Promise<Object>} OSRM route with road-following geometry
     */
    async buildRoadRoute(tspRoute) {
        if (!tspRoute || tspRoute.length === 0) {
            return null;
        }

        // Convert TSP route to waypoints format
        const waypoints = tspRoute.map(point => ({
            lat: point.lat,
            lng: point.lng
        }));

        return await this.getRoute(waypoints);
    }
}

module.exports = new OSRMRouter();
