class GraphBuilder {
    constructor() {
        this.nodes = {};
        this.edges = {};
    }

    addNode(id, lat, lng, name) {
        this.nodes[id] = { id, lat, lng, name };
    }

    addEdge(from, to, distance) {
        this.edges[`${from}-${to}`] = { from, to, distance };
        this.edges[`${to}-${from}`] = { from: to, to: from, distance };
    }

    buildFromOrders(orders) {
        this.nodes = {};
        this.edges = {};
        
        // Add all source and destination as nodes
        orders.forEach((order, idx) => {
            // Skip orders without valid coordinates
            if (!order.source?.coordinates?.lat || !order.source?.coordinates?.lng) {
                console.warn(`Skipping order ${order.orderNumber}: missing source coordinates`);
                return;
            }
            if (!order.destination?.coordinates?.lat || !order.destination?.coordinates?.lng) {
                console.warn(`Skipping order ${order.orderNumber}: missing destination coordinates`);
                return;
            }
            
            this.addNode(`src_${order._id}`, order.source.coordinates.lat, order.source.coordinates.lng, `Pickup: ${order.orderNumber}`);
            this.addNode(`dst_${order._id}`, order.destination.coordinates.lat, order.destination.coordinates.lng, `Drop: ${order.orderNumber}`);
        });
        
        const nodeIds = Object.keys(this.nodes);
        
        // Create complete graph with distances
        for (let i = 0; i < nodeIds.length; i++) {
            for (let j = i + 1; j < nodeIds.length; j++) {
                const node1 = this.nodes[nodeIds[i]];
                const node2 = this.nodes[nodeIds[j]];
                const distance = this.calculateDistance(node1.lat, node1.lng, node2.lat, node2.lng);
                this.addEdge(nodeIds[i], nodeIds[j], distance);
            }
        }
        
        return this;
    }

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

    getGraph() {
        return { nodes: this.nodes, edges: this.edges };
    }
}

module.exports = new GraphBuilder();
