const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const dotenv = require('dotenv');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const { connectDB, sequelize } = require('./config/database');
const menuRoutes = require('./routes/menuRoutes');
const orderRoutes = require('./routes/orderRoutes');

// Load environment variables
dotenv.config();

// Connect to database
connectDB();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']
  }
});

// Middleware
app.use(cors({
  origin: '*',  // Atau lebih spesifik seperti 'http://localhost:3000'
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  credentials: true
}));

// app.use(cors({
//   origin: ['https://your-frontend-url.com', 'http://localhost:3000'],
//   credentials: true
// }));

app.use(bodyParser.json());

// Tambahkan middleware untuk file statis dengan path absolut
app.use('/images', express.static(path.join(__dirname, 'public/images')));

// Routes
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);

// Socket.io
io.on('connection', (socket) => {
  console.log('New client connected');
  
  socket.on('newOrder', (order) => {
    io.emit('orderNotification', order);
  });
  
  socket.on('statusUpdate', (data) => {
    io.emit('orderStatusUpdated', data);
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

// Sync database models
// Ubah dari { alter: true } menjadi { force: false }
sequelize.sync({ force: false }).then(() => {
  console.log('Database synced');
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});