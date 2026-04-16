class GreedyScheduler {
    scheduleByDeadline(orders) {
        if (!orders.length) return { schedule: [], totalProfit: 0 };
        
        // Sort orders by deadline (earliest first)
        const sorted = [...orders].sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
        
        const schedule = [];
        let timeSlot = 1;
        
        for (const order of sorted) {
            schedule.push({
                orderId: order._id,
                orderNumber: order.orderNumber,
                position: timeSlot++,
                deadline: new Date(order.deadline).toLocaleDateString(),
                profit: order.profit
            });
        }
        
        const totalProfit = schedule.reduce((sum, s) => sum + s.profit, 0);
        
        return {
            schedule,
            totalProfit,
            totalOrders: schedule.length,
            complexity: { time: 'O(n log n)', space: 'O(n)' }
        };
    }
}

module.exports = new GreedyScheduler();
