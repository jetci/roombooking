import express from 'express';
import { z } from 'zod';
import { prisma } from '../index';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/auth';

const router = express.Router();

// Validation schemas
const createBookingSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
  roomId: z.string(),
  equipments: z.array(z.object({
    equipmentId: z.string(),
    quantity: z.number().min(1).default(1)
  })).default([])
});

const updateBookingSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  startTime: z.string().datetime().optional(),
  endTime: z.string().datetime().optional(),
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', 'COMPLETED']).optional(),
  equipments: z.array(z.object({
    equipmentId: z.string(),
    quantity: z.number().min(1).default(1)
  })).optional()
});

// Get all bookings (with filters)
router.get('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { roomId, userId, status, startDate, endDate } = req.query;
    
    const where: any = {};
    
    // Non-admin users can only see their own bookings
    if (req.user!.role === 'USER') {
      where.userId = req.user!.id;
    } else if (userId) {
      where.userId = userId as string;
    }
    
    if (roomId) where.roomId = roomId as string;
    if (status) where.status = status as string;
    
    if (startDate || endDate) {
      where.startTime = {};
      if (startDate) where.startTime.gte = new Date(startDate as string);
      if (endDate) where.startTime.lte = new Date(endDate as string);
    }

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
            department: true
          }
        },
        room: {
          select: {
            name: true,
            capacity: true,
            location: true
          }
        },
        equipments: {
          include: {
            equipment: {
              select: {
                name: true,
                description: true
              }
            }
          }
        }
      },
      orderBy: { startTime: 'desc' }
    });

    res.json({ bookings });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get booking by ID
router.get('/:id', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: req.params.id },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
            department: true
          }
        },
        room: {
          select: {
            name: true,
            capacity: true,
            location: true,
            amenities: true
          }
        },
        equipments: {
          include: {
            equipment: {
              select: {
                name: true,
                description: true
              }
            }
          }
        }
      }
    });

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // Non-admin users can only see their own bookings
    if (req.user!.role === 'USER' && booking.userId !== req.user!.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ booking });
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create booking
router.post('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const validatedData = createBookingSchema.parse(req.body);
    
    const startTime = new Date(validatedData.startTime);
    const endTime = new Date(validatedData.endTime);
    
    // Validate time range
    if (startTime >= endTime) {
      return res.status(400).json({ error: 'End time must be after start time' });
    }
    
    if (startTime < new Date()) {
      return res.status(400).json({ error: 'Cannot book in the past' });
    }

    // Check room availability
    const conflictingBooking = await prisma.booking.findFirst({
      where: {
        roomId: validatedData.roomId,
        status: { in: ['PENDING', 'APPROVED'] },
        OR: [
          {
            startTime: { lte: startTime },
            endTime: { gt: startTime }
          },
          {
            startTime: { lt: endTime },
            endTime: { gte: endTime }
          },
          {
            startTime: { gte: startTime },
            endTime: { lte: endTime }
          }
        ]
      }
    });

    if (conflictingBooking) {
      return res.status(400).json({ error: 'Room is not available for the selected time' });
    }

    // Verify room exists
    const room = await prisma.room.findUnique({
      where: { id: validatedData.roomId }
    });

    if (!room || !room.isActive) {
      return res.status(404).json({ error: 'Room not found or inactive' });
    }

    // Verify equipments exist and have sufficient quantity
    for (const equipment of validatedData.equipments) {
      const equipmentRecord = await prisma.equipment.findUnique({
        where: { id: equipment.equipmentId }
      });

      if (!equipmentRecord || !equipmentRecord.isActive) {
        return res.status(404).json({ error: `Equipment not found or inactive: ${equipment.equipmentId}` });
      }

      if (equipment.quantity > equipmentRecord.quantity) {
        return res.status(400).json({ 
          error: `Insufficient quantity for equipment: ${equipmentRecord.name}. Available: ${equipmentRecord.quantity}, Requested: ${equipment.quantity}` 
        });
      }
    }

    // Create booking with equipments
    const booking = await prisma.booking.create({
      data: {
        title: validatedData.title,
        description: validatedData.description,
        startTime,
        endTime,
        userId: req.user!.id,
        roomId: validatedData.roomId,
        equipments: {
          create: validatedData.equipments.map(eq => ({
            equipmentId: eq.equipmentId,
            quantity: eq.quantity
          }))
        }
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        },
        room: {
          select: {
            name: true,
            capacity: true
          }
        },
        equipments: {
          include: {
            equipment: {
              select: {
                name: true,
                description: true
              }
            }
          }
        }
      }
    });

    res.status(201).json({
      message: 'Booking created successfully',
      booking
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Create booking error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update booking
router.put('/:id', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const validatedData = updateBookingSchema.parse(req.body);

    const existingBooking = await prisma.booking.findUnique({
      where: { id: req.params.id },
      include: { equipments: true }
    });

    if (!existingBooking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // Check permissions
    const isOwner = existingBooking.userId === req.user!.id;
    const isAdmin = req.user!.role === 'ADMIN' || req.user!.role === 'SUPER_ADMIN';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Users can only update their own bookings and only if status is PENDING
    if (!isAdmin && existingBooking.status !== 'PENDING') {
      return res.status(400).json({ error: 'Cannot modify booking after approval/rejection' });
    }

    // Validate time range if provided
    let startTime = existingBooking.startTime;
    let endTime = existingBooking.endTime;

    if (validatedData.startTime) startTime = new Date(validatedData.startTime);
    if (validatedData.endTime) endTime = new Date(validatedData.endTime);

    if (startTime >= endTime) {
      return res.status(400).json({ error: 'End time must be after start time' });
    }

    // Update booking
    const updateData: any = {};
    if (validatedData.title) updateData.title = validatedData.title;
    if (validatedData.description !== undefined) updateData.description = validatedData.description;
    if (validatedData.startTime) updateData.startTime = startTime;
    if (validatedData.endTime) updateData.endTime = endTime;
    if (validatedData.status && isAdmin) updateData.status = validatedData.status;

    const booking = await prisma.booking.update({
      where: { id: req.params.id },
      data: updateData,
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        },
        room: {
          select: {
            name: true,
            capacity: true
          }
        },
        equipments: {
          include: {
            equipment: {
              select: {
                name: true,
                description: true
              }
            }
          }
        }
      }
    });

    // Update equipments if provided
    if (validatedData.equipments) {
      // Delete existing equipment bookings
      await prisma.bookingEquipment.deleteMany({
        where: { bookingId: req.params.id }
      });

      // Create new equipment bookings
      if (validatedData.equipments.length > 0) {
        await prisma.bookingEquipment.createMany({
          data: validatedData.equipments.map(eq => ({
            bookingId: req.params.id,
            equipmentId: eq.equipmentId,
            quantity: eq.quantity
          }))
        });
      }
    }

    res.json({
      message: 'Booking updated successfully',
      booking
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Update booking error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Cancel booking
router.delete('/:id', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: req.params.id }
    });

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // Check permissions
    const isOwner = booking.userId === req.user!.id;
    const isAdmin = req.user!.role === 'ADMIN' || req.user!.role === 'SUPER_ADMIN';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Update status to CANCELLED
    await prisma.booking.update({
      where: { id: req.params.id },
      data: { status: 'CANCELLED' }
    });

    res.json({ message: 'Booking cancelled successfully' });

  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;