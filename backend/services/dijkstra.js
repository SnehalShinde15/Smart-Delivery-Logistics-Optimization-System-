class Dijkstra {
    findShortestPath(graph, sourceId, destId) {
        const nodes = graph.nodes;
        const nodeIds = Object.keys(nodes);
        const sourceIdx = nodeIds.indexOf(sourceId);
        const destIdx = nodeIds.indexOf(destId);
        
        if (sourceIdx === -1 || destIdx === -1) return null;
        
        const n = nodeIds.length;
        const distances = Array(n).fill(Infinity);
        const visited = Array(n).fill(false);
        const previous = Array(n).fill(-1);
        
        distances[sourceIdx] = 0;
        
        for (let count = 0; count < n - 1; count++) {
            let minDist = Infinity;
            let minIdx = -1;
            
            for (let i = 0; i < n; i++) {
                if (!visited[i] && distances[i] <= minDist) {
                    minDist = distances[i];
                    minIdx = i;
                }
            }
            
            if (minIdx === -1) break;
            visited[minIdx] = true;
            
            for (let i = 0; i < n; i++) {
                const edge = graph.edges[`${nodeIds[minIdx]}-${nodeIds[i]}`];
                if (!visited[i] && edge && distances[minIdx] + edge.distance < distances[i]) {
                    distances[i] = distances[minIdx] + edge.distance;
                    previous[i] = minIdx;
                }
            }
        }
        
        // Reconstruct path
        const path = [];
        let current = destIdx;
        while (current !== -1) {
            path.unshift(nodeIds[current]);
            current = previous[current];
        }
        
        return {
            path,
            distance: distances[destIdx],
            visitedOrder: nodeIds.filter((_, i) => visited[i]),
            complexity: { time: 'O(V²)', space: 'O(V)' }
        };
    }
}

module.exports = new Dijkstra();
