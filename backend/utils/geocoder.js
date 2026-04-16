const https = require('https');

// Free Nominatim API (OpenStreetMap) - No API key required
class Geocoder {
    // Fallback coordinates for common Indian cities (when API fails)
    fallbackCoordinates = {
        'pune': { lat: 18.5204, lng: 73.8567 },
        'mumbai': { lat: 19.0760, lng: 72.8777 },
        'delhi': { lat: 28.6139, lng: 77.2090 },
        'bangalore': { lat: 12.9716, lng: 77.5946 },
        'hyderabad': { lat: 17.3850, lng: 78.4867 },
        'chennai': { lat: 13.0827, lng: 80.2707 },
        'kolkata': { lat: 22.5726, lng: 88.3639 },
        'ahmedabad': { lat: 23.0225, lng: 72.5714 },
        'jaipur': { lat: 26.9124, lng: 75.7873 },
        'lucknow': { lat: 26.8467, lng: 80.9462 }
    };

    async geocode(address) {
        // Check fallback first
        const lowerAddress = address.toLowerCase();
        for (const [city, coords] of Object.entries(this.fallbackCoordinates)) {
            if (lowerAddress.includes(city)) {
                console.log(`Using fallback coordinates for: ${city}`);
                return {
                    lat: coords.lat,
                    lng: coords.lng,
                    displayName: address
                };
            }
        }

        // Try Nominatim API with User-Agent header
        return new Promise((resolve, reject) => {
            const encodedAddress = encodeURIComponent(address + ', India');
            const url = `https://nominatim.openstreetmap.org/search?q=${encodedAddress}&format=json&limit=1&countrycodes=in`;
            
            const options = {
                headers: {
                    'User-Agent': 'SmartDeliveryOptimizer/1.0 (educational project)'
                }
            };
            
            https.get(url, options, (response) => {
                let data = '';
                response.on('data', (chunk) => data += chunk);
                response.on('end', () => {
                    try {
                        // Check if response is HTML error page
                        if (data.trim().startsWith('<') || data.includes('Access denied')) {
                            console.warn('Nominatim API access denied, using random coordinates near Pune');
                            // Return random coordinates near Pune as fallback
                            resolve(this.getRandomCoordinates(address));
                            return;
                        }
                        
                        const results = JSON.parse(data);
                        if (results && results.length > 0) {
                            resolve({
                                lat: parseFloat(results[0].lat),
                                lng: parseFloat(results[0].lon),
                                displayName: results[0].display_name
                            });
                        } else {
                            console.warn('Location not found, using fallback coordinates');
                            resolve(this.getRandomCoordinates(address));
                        }
                    } catch (error) {
                        console.warn('Geocoding error, using fallback:', error.message);
                        resolve(this.getRandomCoordinates(address));
                    }
                });
            }).on('error', (err) => {
                console.warn('Network error, using fallback:', err.message);
                resolve(this.getRandomCoordinates(address));
            });
        });
    }

    // Generate pseudo-random coordinates near Pune for demo purposes
    getRandomCoordinates(address) {
        // Generate deterministic "random" coordinates based on address string
        const hash = address.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const lat = 18.5204 + (hash % 100 - 50) / 100; // ±0.5 degrees around Pune
        const lng = 73.8567 + (hash % 100 - 50) / 100;
        
        return {
            lat: parseFloat(lat.toFixed(4)),
            lng: parseFloat(lng.toFixed(4)),
            displayName: address
        };
    }

    // Calculate distance between two coordinates using Haversine formula
    calculateDistance(lat1, lng1, lat2, lng2) {
        const R = 6371; // Earth's radius in km
        const dLat = this.toRad(lat2 - lat1);
        const dLng = this.toRad(lng2 - lng1);
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
                  Math.sin(dLng / 2) * Math.sin(dLng / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    toRad(degrees) {
        return degrees * (Math.PI / 180);
    }
}

module.exports = new Geocoder();
