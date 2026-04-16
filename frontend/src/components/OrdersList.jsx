import React from 'react';

const OrdersList = ({ orders, selectedOrders, onToggleSelect, onSelectAll, onDelete }) => {
    if (orders.length === 0) {
        return (
            <div className="card">
                <h3>📋 Orders</h3>
                <div className="empty-state">
                    <p>No orders yet. Add your first order above!</p>
                </div>
            </div>
        );
    }

    return (
        <div className="card orders-card">
            <div className="orders-header">
                <h3>📋 Orders ({orders.length})</h3>
                <button onClick={onSelectAll} className="btn-secondary">
                    {selectedOrders.length === orders.length ? 'Deselect All' : 'Select All'}
                </button>
            </div>

            <div className="orders-list">
                {orders.map(order => (
                    <div key={order._id} className={`order-item ${selectedOrders.includes(order._id) ? 'selected' : ''}`}>
                        <div className="order-checkbox">
                            <input
                                type="checkbox"
                                checked={selectedOrders.includes(order._id)}
                                onChange={() => onToggleSelect(order._id)}
                            />
                        </div>
                        <div className="order-details">
                            <div className="order-number">{order.orderNumber}</div>
                            <div className="order-addresses">
                                <span className="source">📍 {order.source?.address?.substring(0, 40)}...</span>
                                <span className="arrow">→</span>
                                <span className="dest">🏁 {order.destination?.address?.substring(0, 40)}...</span>
                            </div>
                            <div className="order-meta">
                                <span>⚖️ {order.weight}kg</span>
                                <span>💰 ${order.profit}</span>
                                <span>📏 {order.distance?.toFixed(1)}km</span>
                            </div>
                        </div>
                        <button onClick={() => onDelete(order._id)} className="delete-btn">🗑️</button>
                    </div>
                ))}
            </div>

            <div className="orders-footer">
                <strong>Selected: {selectedOrders.length}</strong> of {orders.length} orders
            </div>
        </div>
    );
};

export default OrdersList;
