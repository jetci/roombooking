import express from 'express';
import authRoutes from './auth';
import userRoutes from './users';
import roomRoutes from './rooms';
import equipmentRoutes from './equipments';
import bookingRoutes from './bookings';

const router = express.Router();

// Mount routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/rooms', roomRoutes);
router.use('/equipments', equipmentRoutes);
router.use('/bookings', bookingRoutes);

// API info route
router.get('/', (req, res) => {
  res.json({
    message: 'Room Booking System API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      rooms: '/api/rooms',
      equipments: '/api/equipments',
      bookings: '/api/bookings',
      health: '/api/health',
      aiAssistant: '/api/ai-assistant'
    }
  });
});

export default router;