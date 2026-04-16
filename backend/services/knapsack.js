class Knapsack {
    optimizeProfit(orders, maxWeight) {
        const n = orders.length;
        const dp = Array(n + 1).fill().map(() => Array(maxWeight + 1).fill(0));
        const selected = Array(n + 1).fill().map(() => Array(maxWeight + 1).fill(false));
        
        // 0/1 Knapsack DP
        for (let i = 1; i <= n; i++) {
            const order = orders[i - 1];
            const weight = order.weight;
            const profit = order.profit;
            
            for (let w = 1; w <= maxWeight; w++) {
                if (weight <= w) {
                    const include = profit + dp[i - 1][w - weight];
                    const exclude = dp[i - 1][w];
                    if (include > exclude) {
                        dp[i][w] = include;
                        selected[i][w] = true;
                    } else {
                        dp[i][w] = exclude;
                    }
                } else {
                    dp[i][w] = dp[i - 1][w];
                }
            }
        }
        
        // Backtrack to find selected orders
        const selectedOrders = [];
        let w = maxWeight;
        for (let i = n; i > 0; i--) {
            if (selected[i][w]) {
                selectedOrders.push(orders[i - 1]);
                w -= orders[i - 1].weight;
            }
        }
        
        return {
            selectedOrders: selectedOrders.map(o => ({
                orderNumber: o.orderNumber,
                weight: o.weight,
                profit: o.profit
            })),
            totalProfit: dp[n][maxWeight],
            totalWeight: selectedOrders.reduce((sum, o) => sum + o.weight, 0),
            capacity: maxWeight,
            utilization: ((selectedOrders.reduce((sum, o) => sum + o.weight, 0) / maxWeight) * 100).toFixed(1),
            complexity: { time: `O(n×W) = O(${n}×${maxWeight})`, space: 'O(n×W)' }
        };
    }
}

module.exports = new Knapsack();
