const mongoose = require('mongoose');

const orderSequenceSchema = new mongoose.Schema({
    orderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        required: true
    },
    sequence: {
        type: Number,
        required: true
    },
    type: {
        type: String,
        enum: ['pickup', 'delivery'],
        required: true
    },
    address: String,
    coordinates: {
        lat: Number,
        lng: Number
    }
});

const algorithmResultSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    description: String,
    result: mongoose.Schema.Types.Mixed,
    executionTime: Number
});

const locationSchema = new mongoose.Schema({
    lat: Number,
    lng: Number,
    type: String,
    orderNumber: String,
    address: String
}, { _id: false });

const optimizationSchema = new mongoose.Schema({
    name: {
        type: String,
        default: function() {
            return `Optimization ${new Date().toLocaleString()}`;
        }
    },
    selectedOrders: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        required: true
    }],
    optimizedSequence: [orderSequenceSchema],
    totalDistance: {
        type: Number,
        default: 0
    },
    roadDistance: {
        type: Number,
        default: 0
    },
    estimatedTime: {
        type: Number,
        default: 0
    },
    estimatedCost: {
        type: Number,
        default: 0
    },
    totalProfit: {
        type: Number,
        default: 0
    },
    routeGeometry: {
        type: {
            type: String,
            enum: ['LineString'],
            default: 'LineString'
        },
        coordinates: [[Number]]
    },
    algorithmsUsed: [algorithmResultSchema],
    impact: {
        fuelSaved: { type: Number, default: 0 },
        timeSaved: { type: Number, default: 0 },
        co2Reduced: { type: Number, default: 0 }
    },
    mapData: {
        locations: [locationSchema],
        route: [[Number]],
        bounds: mongoose.Schema.Types.Mixed,
        roadRouteInfo: {
            isFallback: Boolean,
            distance: Number,
            duration: Number
        }
    },
    isActive: {
        type: Boolean,
        default: true
    },
    version: {
        type: Number,
        default: 1
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Index for querying active optimizations
optimizationSchema.index({ isActive: 1, createdAt: -1 });

// Pre-save middleware to update timestamp
optimizationSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

// Static method to deactivate all other optimizations
optimizationSchema.statics.deactivateAll = async function() {
    return this.updateMany({ isActive: true }, { isActive: false });
};

// Static method to get latest active optimization
optimizationSchema.statics.getLatestActive = async function() {
    return this.findOne({ isActive: true })
        .populate('selectedOrders')
        .sort({ createdAt: -1 });
};

module.exports = mongoose.model('Optimization', optimizationSchema);
