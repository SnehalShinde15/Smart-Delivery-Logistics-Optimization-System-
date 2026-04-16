class TSPBranchBound {
    constructor() {
        this.bestRoute = null;
        this.bestCost = Infinity;
    }

    solveTSP(locations) {
        this.bestRoute = null;
        this.bestCost = Infinity;
        
        const n = locations.length;
        if (n < 2) return { route: locations, totalDistance: 0 };
        
        // Create distance matrix
        const dist = Array(n).fill().map(() => Array(n).fill(0));
        for (let i = 0; i < n; i++) {
            for (let j = 0; j < n; j++) {
                if (i !== j) {
                    dist[i][j] = this.calculateDistance(
                        locations[i].lat, locations[i].lng,
                        locations[j].lat, locations[j].lng
                    );
                }
            }
        }
        
        // Branch and bound
        const initialPath = [0];
        const visited = new Set([0]);
        this.branchAndBound(dist, initialPath, visited, 0, 0);
        
        // Format route
        const route = this.bestRoute.map(idx => ({
            name: locations[idx].name,
            lat: locations[idx].lat,
            lng: locations[idx].lng
        }));
        
        return {
            route,
            totalDistance: this.bestCost.toFixed(2),
            nodesExplored: this.bestRoute?.length || 0,
            complexity: { time: 'O(n!×n) worst case', space: 'O(n²)' }
        };
    }

    branchAndBound(dist, path, visited, currentCost, level) {
        const n = dist.length;
        
        if (level === n - 1) {
            // Complete path, add return to start
            const totalCost = currentCost + dist[path[path.length - 1]][0];
            if (totalCost < this.bestCost) {
                this.bestCost = totalCost;
                this.bestRoute = [...path, 0];
            }
            return;
        }
        
        const lastNode = path[path.length - 1];
        
        for (let next = 0; next < n; next++) {
            if (!visited.has(next) && dist[lastNode][next] > 0) {
                const newCost = currentCost + dist[lastNode][next];
                
                // Calculate lower bound for pruning
                const bound = this.calculateBound(dist, visited, next, newCost);
                
                if (bound < this.bestCost) {
                    path.push(next);
                    visited.add(next);
                    this.branchAndBound(dist, path, visited, newCost, level + 1);
                    path.pop();
                    visited.delete(next);
                }
            }
        }
    }

    calculateBound(dist, visited, lastNode, currentCost) {
        const n = dist.length;
        let bound = currentCost;
        
        // Add minimum outgoing edges for unvisited nodes
        for (let i = 0; i < n; i++) {
            if (!visited.has(i) && i !== lastNode) {
                let min = Infinity;
                for (let j = 0; j < n; j++) {
                    if (i !== j && !visited.has(j)) {
                        min = Math.min(min, dist[i][j]);
                    }
                }
                if (min !== Infinity) bound += min;
            }
        }
        
        return bound;
    }

    calculateDistance(lat1, lng1, lat2, lng2) {
        const R = 6371;
        const dLat = this.toRad(lat2 - lat1);
        const dLng = this.toRad(lng2 - lng1);
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
                  Math.sin(dLng / 2) * Math.sin(dLng / 2);
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    toRad(deg) {
        return deg * (Math.PI / 180);
    }
}

module.exports = new TSPBranchBound();
