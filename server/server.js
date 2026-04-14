const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const mongoose = require('mongoose');

dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors());
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// Serve static files
app.use('/uploads', express.static('uploads'));

// Database Connection
const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

connectDB();

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/complaints', require('./routes/complaintRoutes'));
app.use('/api/sos', require('./routes/sosRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/chat', require('./routes/chatRoutes'));
app.use('/api/emergency-contacts', require('./routes/emergencyRoutes'));
app.use('/api/location', require('./routes/locationRoutes'));
app.use('/api/admin/charts', require('./routes/chartRoutes'));

// Temporary Debug Route
app.get('/api/debug/teams', async (req, res) => {
    try {
        const User = require('./models/User');
        const teams = await User.find({ role: { $in: ['RescueTeam', 'Officer'] } }).select('name city isAvailable location role');
        res.json(teams);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.use('/api/admin/charts', require('./routes/chartRoutes'));

// Root route
app.get('/', (req, res) => {
    res.send('Quick Fix Sorter API is running...');
});

// Error handling middleware (must be after all routes)
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Something went wrong!' });
});

// 404 handler (must be last)
app.use((req, res) => {
    console.log('404 - Route not found:', req.method, req.url);
    res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
