import React, { useState } from 'react';
import { MapPin, Flag, Scale, DollarSign, Calendar, Loader2, Plus } from 'lucide-react';

const OrderForm = ({ onSubmit }) => {
    const [formData, setFormData] = useState({
        sourceAddress: '',
        destAddress: '',
        weight: '1',
        profit: '50',
        deadline: ''
    });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.sourceAddress || !formData.destAddress) {
            alert('Please enter both source and destination addresses');
            return;
        }
        
        setLoading(true);
        try {
            // Convert string values to numbers before submitting
            const submitData = {
                ...formData,
                weight: parseFloat(formData.weight) || 1,
                profit: parseFloat(formData.profit) || 50
            };
            await onSubmit(submitData);
            setFormData({
                sourceAddress: '',
                destAddress: '',
                weight: '1',
                profit: '50',
                deadline: ''
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-green-500" />
                    Pickup Address
                </label>
                <input
                    type="text"
                    placeholder="Enter pickup location (e.g., Akurdi, Pune)"
                    value={formData.sourceAddress}
                    onChange={(e) => setFormData({ ...formData, sourceAddress: e.target.value })}
                    className="input-field"
                    required
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Flag className="w-4 h-4 text-red-500" />
                    Delivery Address
                </label>
                <input
                    type="text"
                    placeholder="Enter delivery location (e.g., Hinjewadi, Pune)"
                    value={formData.destAddress}
                    onChange={(e) => setFormData({ ...formData, destAddress: e.target.value })}
                    className="input-field"
                    required
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                        <Scale className="w-4 h-4 text-blue-500" />
                        Weight (kg)
                    </label>
                    <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        max="100"
                        value={formData.weight}
                        onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                        className="input-field"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-green-500" />
                        Profit ($)
                    </label>
                    <input
                        type="number"
                        step="1"
                        min="0"
                        value={formData.profit}
                        onChange={(e) => setFormData({ ...formData, profit: e.target.value })}
                        className="input-field"
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-purple-500" />
                    Deadline
                </label>
                <input
                    type="datetime-local"
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    className="input-field"
                />
            </div>

            <button 
                type="submit" 
                disabled={loading} 
                className="w-full btn-primary flex items-center justify-center gap-2 py-3 disabled:opacity-50"
            >
                {loading ? (
                    <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Adding Order...
                    </>
                ) : (
                    <>
                        <Plus className="w-5 h-5" />
                        Add Order
                    </>
                )}
            </button>
        </form>
    );
};

export default OrderForm;
