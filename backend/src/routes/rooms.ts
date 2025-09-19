import express from 'express';
import { z } from 'zod';
import { prisma } from '../index';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/auth';

const router = express.Router();

// Validation schemas
const createRoomSchema = z.object({
  name: z.string().min(1),
  capacity: z.number().min(1),
  description: z.string().optional(),
  amenities: z.array(z.string()).default([]),
  location: z.string().optional(),
});

const updateRoomSchema = createRoomSchema.partial();

// Get all rooms
router.get('/', async (req, res) => {
  try {
    const rooms = await prisma.room.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' }
    });

    res.json({ rooms });
  } catch (error) {
    console.error('Get rooms error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get room by ID
router.get('/:id', async (req, res) => {
  try {
    const room = await prisma.room.findUnique({
      where: { id: req.params.id },
      include: {
        bookings: {
          where: {
            startTime: {
              gte: new Date()
            }
          },
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true
              }
            }
          },
          orderBy: { startTime: 'asc' }
        }
      }
    });

    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    res.json({ room });
  } catch (error) {
    console.error('Get room error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create room (Admin only)
router.post('/', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const validatedData = createRoomSchema.parse(req.body);

    // Check if room name already exists
    const existingRoom = await prisma.room.findUnique({
      where: { name: validatedData.name }
    });

    if (existingRoom) {
      return res.status(400).json({ error: 'Room name already exists' });
    }

    const room = await prisma.room.create({
      data: validatedData
    });

    res.status(201).json({
      message: 'Room created successfully',
      room
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Create room error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update room (Admin only)
router.put('/:id', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const validatedData = updateRoomSchema.parse(req.body);

    // Check if room exists
    const existingRoom = await prisma.room.findUnique({
      where: { id: req.params.id }
    });

    if (!existingRoom) {
      return res.status(404).json({ error: 'Room not found' });
    }

    // Check if new name conflicts with existing room
    if (validatedData.name && validatedData.name !== existingRoom.name) {
      const nameConflict = await prisma.room.findUnique({
        where: { name: validatedData.name }
      });

      if (nameConflict) {
        return res.status(400).json({ error: 'Room name already exists' });
      }
    }

    const room = await prisma.room.update({
      where: { id: req.params.id },
      data: validatedData
    });

    res.json({
      message: 'Room updated successfully',
      room
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Update room error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete room (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const room = await prisma.room.findUnique({
      where: { id: req.params.id }
    });

    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    // Soft delete - set isActive to false
    await prisma.room.update({
      where: { id: req.params.id },
      data: { isActive: false }
    });

    res.json({ message: 'Room deleted successfully' });

  } catch (error) {
    console.error('Delete room error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;