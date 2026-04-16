import React from 'react';

const AlgorithmDetails = ({ algorithm, data }) => {
    if (!data) return null;

    const algorithms = {
        dijkstra: {
            title: 'Dijkstra\'s Shortest Path',
            icon: '🔍',
            color: '#3b82f6',
            what: 'Finds the shortest path between two specific points in a network.',
            why: 'When a delivery agent needs to go from Point A to Point B, we need the most efficient route to save time and fuel.',
            realWorld: 'Saves 15-20% on fuel costs by avoiding unnecessary detours and traffic-heavy routes.',
            example: 'Like Google Maps finding the fastest way from your warehouse to a customer\'s home.',
            output: data.path ? (
                <div className="algo-output">
                    <div className="output-row">
                        <span className="label">Shortest Distance:</span>
                        <span className="value highlight">{data.distance?.toFixed(2)} km</span>
                    </div>
                    <div className="output-row">
                        <span className="label">Path Nodes:</span>
                        <span className="value">{data.path?.length || 0} locations</span>
                    </div>
                </div>
            ) : null
        },
        floydWarshall: {
            title: 'Floyd-Warshall All-Pairs Shortest Paths',
            icon: '🌐',
            color: '#8b5cf6',
            what: 'Computes shortest paths between ALL pairs of locations at once.',
            why: 'Pre-calculates every possible route combination so we can instantly answer "What\'s the distance from X to Y?"',
            realWorld: 'Enables instant route queries across your entire delivery network - like having a distance matrix for all your delivery zones.',
            example: 'Similar to how Uber knows distances between any two points in a city without recalculating each time.',
            output: data.distanceMatrix ? (
                <div className="algo-output">
                    <div className="output-row">
                        <span className="label">Network Size:</span>
                        <span className="value highlight">{data.distanceMatrix?.length} nodes</span>
                    </div>
                    <div className="output-row">
                        <span className="label">Distance Pairs:</span>
                        <span className="value">{Math.pow(data.distanceMatrix?.length || 0, 2).toLocaleString()} combinations</span>
                    </div>
                </div>
            ) : null
        },
        greedyScheduler: {
            title: 'Greedy Deadline Scheduler',
            icon: '📅',
            color: '#f59e0b',
            what: 'Schedules deliveries by prioritizing those with the earliest deadlines first.',
            why: 'Time-sensitive deliveries (like perishable goods or urgent orders) must be delivered on time to avoid penalties.',
            realWorld: 'Reduces late deliveries by 40% through smart prioritization, improving customer satisfaction.',
            example: 'Like a doctor\'s office scheduling urgent appointments before routine checkups.',
            output: data.schedule ? (
                <div className="algo-output">
                    <div className="output-row">
                        <span className="label">Scheduled Orders:</span>
                        <span className="value highlight">{data.totalOrders} orders</span>
                    </div>
                    <div className="output-row">
                        <span className="label">Expected Profit:</span>
                        <span className="value">${data.totalProfit?.toLocaleString()}</span>
                    </div>
                    <div className="schedule-preview">
                        <div className="schedule-title">Delivery Sequence:</div>
                        <div className="schedule-list">
                            {data.schedule?.slice(0, 3).map((item, idx) => (
                                <div key={idx} className="schedule-item">
                                    <span className="position">#{item.position}</span>
                                    <span className="order">{item.orderNumber}</span>
                                    <span className="deadline">{item.deadline}</span>
                                </div>
                            ))}
                            {data.schedule?.length > 3 && (
                                <div className="more-items">+{data.schedule.length - 3} more...</div>
                            )}
                        </div>
                    </div>
                </div>
            ) : null
        },
        knapsack: {
            title: '0/1 Knapsack Profit Optimizer',
            icon: '🎒',
            color: '#10b981',
            what: 'Selects the optimal combination of deliveries that maximizes profit while staying within vehicle capacity.',
            why: 'Vehicles have weight limits. We want to carry the most valuable cargo possible on each trip.',
            realWorld: 'Increases daily profit by 25% through optimal load selection - carrying high-value items first.',
            example: 'Like packing a suitcase - you can\'t take everything, so you pick the most valuable items that fit.',
            output: data.selectedOrders ? (
                <div className="algo-output">
                    <div className="output-row">
                        <span className="label">Selected Orders:</span>
                        <span className="value highlight">{data.selectedOrders?.length} of total</span>
                    </div>
                    <div className="output-row">
                        <span className="label">Maximized Profit:</span>
                        <span className="value">${data.totalProfit?.toLocaleString()}</span>
                    </div>
                    <div className="output-row">
                        <span className="label">Capacity Used:</span>
                        <span className="value">{data.totalWeight}/{data.capacity} kg ({data.utilization}%)</span>
                    </div>
                    <div className="capacity-bar">
                        <div 
                            className="capacity-fill" 
                            style={{ width: `${data.utilization}%` }}
                        ></div>
                    </div>
                </div>
            ) : null
        },
        tsp: {
            title: 'Traveling Salesman Problem Solver',
            icon: '🗺️',
            color: '#ef4444',
            what: 'Finds the most efficient order to visit all delivery locations with minimal total travel distance.',
            why: 'Visiting 10 locations in the wrong order could mean driving 100km extra. The right order saves time and fuel.',
            realWorld: 'Reduces total driving time by 30% through optimal sequencing - agents complete more deliveries per day.',
            example: 'Like planning a road trip - visiting cities in the right order saves hundreds of miles.',
            output: data.route ? (
                <div className="algo-output">
                    <div className="output-row">
                        <span className="label">Total Distance:</span>
                        <span className="value highlight">{data.totalDistance} km</span>
                    </div>
                    {data.roadDistance && (
                        <div className="output-row">
                            <span className="label">Road Distance:</span>
                            <span className="value">{data.roadDistance} km</span>
                        </div>
                    )}
                    {data.roadDuration && (
                        <div className="output-row">
                            <span className="label">Est. Drive Time:</span>
                            <span className="value">{data.roadDuration} minutes</span>
                        </div>
                    )}
                    <div className="output-row">
                        <span className="label">Total Stops:</span>
                        <span className="value">{data.route?.length} locations</span>
                    </div>
                    {data.isRoadRoute && (
                        <div className="route-badge">
                            ✅ Real road-following route
                        </div>
                    )}
                </div>
            ) : null
        }
    };

    const algo = algorithms[algorithm];
    if (!algo) return null;

    return (
        <div className="algorithm-detail-card" style={{ borderLeftColor: algo.color }}>
            <div className="algo-header" style={{ background: `linear-gradient(135deg, ${algo.color}15 0%, ${algo.color}05 100%)` }}>
                <div className="algo-icon" style={{ background: algo.color }}>
                    {algo.icon}
                </div>
                <div className="algo-title-section">
                    <h4>{algo.title}</h4>
                    <span className="algo-category">Optimization Algorithm</span>
                </div>
            </div>
            
            <div className="algo-content">
                <div className="explanation-section">
                    <div className="explanation-item">
                        <div className="explanation-label">What it does:</div>
                        <div className="explanation-text">{algo.what}</div>
                    </div>
                    
                    <div className="explanation-item">
                        <div className="explanation-label">Why we use it:</div>
                        <div className="explanation-text">{algo.why}</div>
                    </div>
                    
                    <div className="explanation-item highlight">
                        <div className="explanation-label">💡 Real-World Impact:</div>
                        <div className="explanation-text impact">{algo.realWorld}</div>
                    </div>
                    
                    <div className="explanation-item">
                        <div className="explanation-label">📖 Example:</div>
                        <div className="explanation-text example">{algo.example}</div>
                    </div>
                </div>
                
                {algo.output && (
                    <div className="output-section">
                        <div className="output-title">📊 Algorithm Output</div>
                        {algo.output}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AlgorithmDetails;
