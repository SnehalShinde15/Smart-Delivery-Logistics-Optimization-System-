const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    orderNumber: {
        type: String,
        unique: true,
        default: () => 'ORD-' + Date.now() + '-' + Math.floor(Math.random() * 1000)
    },
    source: {
        address: { type: String, required: true },
        coordinates: { lat: Number, lng: Number },
        placeId: String
    },
    destination: {
        address: { type: String, required: true },
        coordinates: { lat: Number, lng: Number },
        placeId: String
    },
    weight: {
        type: Number,
        default: 1,
        min: 0.1,
        max: 100
    },
    profit: {
        type: Number,
        default: 50,
        min: 0
    },
    deadline: {
        type: Date,
        default: () => new Date(Date.now() + 24 * 60 * 60 * 1000)
    },
    distance: {
        type: Number,
        default: 0
    },
    duration: {
        type: Number,
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Order', orderSchema);
