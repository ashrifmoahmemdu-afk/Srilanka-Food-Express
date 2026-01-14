const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const Product = require('./models/Product');
const Message = require('./models/Message');
const Order = require('./models/Order');
const Review = require('./models/Review');

const app = express();
const PORT = 8000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname)); // Serve static files from current directory

// MongoDB Connection
const MONGO_URI = 'mongodb://localhost:27017/food-express';

mongoose.connect(MONGO_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.log(err));

// Seed Database (Initial Data Import)
const seedDatabase = async () => {
    try {
        const count = await Product.countDocuments();
        if (count === 0) {
            const dataPath = path.join(__dirname, 'products.json');
            const jsonData = fs.readFileSync(dataPath, 'utf-8');
            const products = JSON.parse(jsonData);

            await Product.insertMany(products);
            console.log('Database seeded with initial products');
        }

        // Seed reviews if empty
        const reviewCount = await Review.countDocuments();
        if (reviewCount === 0) {
            const seedReviews = [
                { name: "John Doe", rating: 5, text: "Excellent kottu! Best in town.", image: "https://randomuser.me/api/portraits/men/1.jpg" },
                { name: "Jane Smith", rating: 4, text: "Very authentic flavors.", image: "https://randomuser.me/api/portraits/women/2.jpg" }
            ];
            await Review.insertMany(seedReviews);
            console.log('Database seeded with initial reviews');
        }
    } catch (error) {
        console.error('Error seeding database:', error);
    }
};

// Routes
app.get('/api/products', async (req, res) => {
    try {
        const { search } = req.query;
        let query = {};

        if (search) {
            query = {
                $or: [
                    { name: { $regex: search, $options: 'i' } },
                    { description: { $regex: search, $options: 'i' } },
                    { category: { $regex: search, $options: 'i' } }
                ]
            };
        }

        const products = await Product.find(query);
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Contact Form Endpoint
app.post('/api/contact', async (req, res) => {
    try {
        const { name, email, message } = req.body;

        const newMessage = new Message({
            name,
            email,
            message
        });

        await newMessage.save();
        console.log(`New Message from ${name}: ${message}`);

        res.status(201).json({ message: 'Message sent successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error sending message', error: error.message });
    }
});

// Order Endpoints
app.get('/api/orders', async (req, res) => {
    try {
        const orders = await Order.find().sort({ date: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching orders', error: error.message });
    }
});

app.post('/api/orders', async (req, res) => {
    try {
        const { customer, items, total } = req.body;

        const newOrder = new Order({
            customer,
            items,
            total
        });

        await newOrder.save();
        console.log(`New Order from ${customer.name} for LKR ${total}`);

        res.status(201).json({ message: 'Order placed successfully', orderId: newOrder._id });
    } catch (error) {
        res.status(500).json({ message: 'Error placing order', error: error.message });
    }
});

// Message Endpoints
app.get('/api/messages', async (req, res) => {
    try {
        const messages = await Message.find().sort({ date: -1 });
        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching messages', error: error.message });
    }
});

app.delete('/api/messages/:id', async (req, res) => {
    try {
        await Message.findByIdAndDelete(req.params.id);
        res.json({ message: 'Message deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting message' });
    }
});

// Review Endpoints
app.get('/api/reviews', async (req, res) => {
    try {
        const reviews = await Review.find().sort({ date: -1 });
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching reviews' });
    }
});

app.post('/api/reviews', async (req, res) => {
    try {
        const newReview = new Review(req.body);
        await newReview.save();
        res.status(201).json(newReview);
    } catch (error) {
        res.status(500).json({ message: 'Error posting review' });
    }
});

// Admin Order Status Update
app.patch('/api/orders/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        const updatedOrder = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
        res.json(updatedOrder);
    } catch (error) {
        res.status(500).json({ message: 'Error updating order status' });
    }
});

app.delete('/api/orders/:id', async (req, res) => {
    try {
        await Order.findByIdAndDelete(req.params.id);
        res.json({ message: 'Order deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting order' });
    }
});

// Start Server and Seed
app.listen(PORT, async () => {
    console.log(`Server running on http://localhost:${PORT}`);
    await seedDatabase();
});
