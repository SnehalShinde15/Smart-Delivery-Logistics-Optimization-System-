class FloydWarshall {
    computeAllPairsDistances(graph) {
        const nodes = graph.nodes;
        const nodeIds = Object.keys(nodes);
        const n = nodeIds.length;
        
        // Initialize distance matrix
        let dist = Array(n).fill().map(() => Array(n).fill(Infinity));
        for (let i = 0; i < n; i++) dist[i][i] = 0;
        
        // Fill initial distances
        for (const [key, edge] of Object.entries(graph.edges)) {
            const [from, to] = key.split('-');
            const i = nodeIds.indexOf(from);
            const j = nodeIds.indexOf(to);
            if (i !== -1 && j !== -1) {
                dist[i][j] = edge.distance;
            }
        }
        
        // Floyd-Warshall algorithm
        for (let k = 0; k < n; k++) {
            for (let i = 0; i < n; i++) {
                for (let j = 0; j < n; j++) {
                    if (dist[i][k] + dist[k][j] < dist[i][j]) {
                        dist[i][j] = dist[i][k] + dist[k][j];
                    }
                }
            }
        }
        
        // Format result
        const result = [];
        for (let i = 0; i < n; i++) {
            result.push({
                from: nodeIds[i],
                distances: nodeIds.map((to, j) => ({
                    to,
                    distance: dist[i][j] === Infinity ? '∞' : dist[i][j].toFixed(2)
                }))
            });
        }
        
        return {
            distanceMatrix: result,
            complexity: { time: 'O(V³)', space: 'O(V²)' }
        };
    }
}

module.exports = new FloydWarshall();
