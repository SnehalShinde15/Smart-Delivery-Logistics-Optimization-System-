const mongoose = require('mongoose');
const Order = require('./models/Order');
require('dotenv').config();

// Sample orders in Pune and PCMC area
const sampleOrders = [
    {
        source: {
            address: 'Hinjewadi Phase 1, Pune',
            coordinates: { lat: 18.5971, lng: 73.7188 },
            placeId: 'Hinjewadi IT Park'
        },
        destination: {
            address: 'Aundh, Pune',
            coordinates: { lat: 18.5580, lng: 73.8072 },
            placeId: 'Aundh Residential Area'
        },
        weight: 2.5,
        profit: 120,
        distance: 12.5
    },
    {
        source: {
            address: 'Baner, Pune',
            coordinates: { lat: 18.5590, lng: 73.7868 },
            placeId: 'Baner Commercial Hub'
        },
        destination: {
            address: 'Kothrud, Pune',
            coordinates: { lat: 18.5074, lng: 73.8077 },
            placeId: 'Kothrud Residential'
        },
        weight: 1.8,
        profit: 85,
        distance: 8.3
    },
    {
        source: {
            address: 'Wakad, Pimpri-Chinchwad',
            coordinates: { lat: 18.6239, lng: 73.7535 },
            placeId: 'Wakad Residential'
        },
        destination: {
            address: 'Pimple Saudagar, PCMC',
            coordinates: { lat: 18.5991, lng: 73.7626 },
            placeId: 'Pimple Saudagar'
        },
        weight: 3.2,
        profit: 150,
        distance: 5.2
    },
    {
        source: {
            address: 'Magarpatta City, Hadapsar',
            coordinates: { lat: 18.5204, lng: 73.9310 },
            placeId: 'Magarpatta IT Park'
        },
        destination: {
            address: 'Koregaon Park, Pune',
            coordinates: { lat: 18.5362, lng: 73.8939 },
            placeId: 'Koregaon Park'
        },
        weight: 4.5,
        profit: 200,
        distance: 9.8
    },
    {
        source: {
            address: 'Kharadi, Pune',
            coordinates: { lat: 18.5539, lng: 73.9473 },
            placeId: 'Kharadi IT Hub'
        },
        destination: {
            address: 'Viman Nagar, Pune',
            coordinates: { lat: 18.5679, lng: 73.9143 },
            placeId: 'Viman Nagar'
        },
        weight: 2.0,
        profit: 95,
        distance: 6.5
    },
    {
        source: {
            address: 'Pimpri, PCMC',
            coordinates: { lat: 18.6298, lng: 73.7997 },
            placeId: 'Pimpri Industrial'
        },
        destination: {
            address: 'Chinchwad, PCMC',
            coordinates: { lat: 18.6408, lng: 73.7785 },
            placeId: 'Chinchwad Residential'
        },
        weight: 5.0,
        profit: 180,
        distance: 4.2
    },
    {
        source: {
            address: 'Shivaji Nagar, Pune',
            coordinates: { lat: 18.5308, lng: 73.8475 },
            placeId: 'Shivaji Nagar Market'
        },
        destination: {
            address: 'Camp, Pune',
            coordinates: { lat: 18.5158, lng: 73.8772 },
            placeId: 'Camp Area'
        },
        weight: 1.5,
        profit: 75,
        distance: 4.8
    },
    {
        source: {
            address: 'Bhosari, PCMC',
            coordinates: { lat: 18.6235, lng: 73.8331 },
            placeId: 'Bhosari Industrial'
        },
        destination: {
            address: 'Ravet, PCMC',
            coordinates: { lat: 18.6567, lng: 73.7422 },
            placeId: 'Ravet Residential'
        },
        weight: 3.8,
        profit: 165,
        distance: 11.2
    },
    {
        source: {
            address: 'Kalyani Nagar, Pune',
            coordinates: { lat: 18.5489, lng: 73.9000 },
            placeId: 'Kalyani Nagar'
        },
        destination: {
            address: 'Yerwada, Pune',
            coordinates: { lat: 18.5529, lng: 73.8796 },
            placeId: 'Yerwada'
        },
        weight: 2.2,
        profit: 110,
        distance: 3.5
    },
    {
        source: {
            address: 'Akurdi, PCMC',
            coordinates: { lat: 18.6485, lng: 73.7647 },
            placeId: 'Akurdi Railway Station'
        },
        destination: {
            address: 'Nigdi, PCMC',
            coordinates: { lat: 18.6621, lng: 73.7663 },
            placeId: 'Nigdi Pradhikaran'
        },
        weight: 1.2,
        profit: 60,
        distance: 2.8
    }
];

async function seedOrders() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/delivery_optimizer');
        console.log('Connected to MongoDB');

        // Clear existing orders
        await Order.deleteMany({});
        console.log('Cleared existing orders');

        // Create orders with deadlines spread across next 3 days
        const now = new Date();
        const ordersToCreate = sampleOrders.map((order, index) => ({
            ...order,
            deadline: new Date(now.getTime() + (24 + index * 6) * 60 * 60 * 1000) // Spread across 3 days
        }));

        // Insert orders
        const createdOrders = await Order.insertMany(ordersToCreate);
        console.log(`✅ Successfully created ${createdOrders.length} sample orders`);

        // Display created orders
        createdOrders.forEach(order => {
            console.log(`\n📦 ${order.orderNumber}`);
            console.log(`   From: ${order.source.address}`);
            console.log(`   To: ${order.destination.address}`);
            console.log(`   Weight: ${order.weight}kg | Profit: $${order.profit} | Distance: ${order.distance}km`);
        });

        console.log('\n✨ Done! You can now test the optimization with these orders.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding orders:', error);
        process.exit(1);
    }
}

seedOrders();
