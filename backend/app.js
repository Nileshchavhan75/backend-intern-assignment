const express = require('express');
const cors = require('cors');
require('dotenv').config();

// This will test database connection
require('./config/database');

const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');

const app = express();

// Fix CORS - Update this middleware
app.use(cors({
    origin: true, // Allow all origins in development
    credentials: true
}));

app.use(express.json());

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/tasks', taskRoutes);

// Health check
app.get('/api/v1/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'Server is running',
        timestamp: new Date().toISOString()
    });
});

// Simple API documentation route
app.get('/api/v1/docs', (req, res) => {
    res.json({
        message: 'API Documentation',
        endpoints: {
            auth: {
                register: 'POST /api/v1/auth/register',
                login: 'POST /api/v1/auth/login',
                profile: 'GET /api/v1/auth/me'
            },
            tasks: {
                list: 'GET /api/v1/tasks',
                create: 'POST /api/v1/tasks',
                update: 'PUT /api/v1/tasks/:id',
                delete: 'DELETE /api/v1/tasks/:id'
            }
        }
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({ 
        success: false, 
        message: 'API endpoint not found' 
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`❤️  Health check: http://localhost:${PORT}/api/v1/health`);
    console.log(`📚 API Docs: http://localhost:${PORT}/api/v1/docs`);
});