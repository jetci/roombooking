import express from 'express';
import { z } from 'zod';
import { prisma } from '../index';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/auth';

const router = express.Router();

// Validation schemas
const createEquipmentSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  quantity: z.number().min(1).default(1),
});

const updateEquipmentSchema = createEquipmentSchema.partial();

// Get all equipments
router.get('/', async (req, res) => {
  try {
    const equipments = await prisma.equipment.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' }
    });

    res.json({ equipments });
  } catch (error) {
    console.error('Get equipments error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get equipment by ID
router.get('/:id', async (req, res) => {
  try {
    const equipment = await prisma.equipment.findUnique({
      where: { id: req.params.id },
      include: {
        bookingEquipments: {
          include: {
            booking: {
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
                    name: true
                  }
                }
              }
            }
          },
          where: {
            booking: {
              startTime: {
                gte: new Date()
              }
            }
          }
        }
      }
    });

    if (!equipment) {
      return res.status(404).json({ error: 'Equipment not found' });
    }

    res.json({ equipment });
  } catch (error) {
    console.error('Get equipment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create equipment (Admin only)
router.post('/', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const validatedData = createEquipmentSchema.parse(req.body);

    const equipment = await prisma.equipment.create({
      data: validatedData
    });

    res.status(201).json({
      message: 'Equipment created successfully',
      equipment
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Create equipment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update equipment (Admin only)
router.put('/:id', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const validatedData = updateEquipmentSchema.parse(req.body);

    const existingEquipment = await prisma.equipment.findUnique({
      where: { id: req.params.id }
    });

    if (!existingEquipment) {
      return res.status(404).json({ error: 'Equipment not found' });
    }

    const equipment = await prisma.equipment.update({
      where: { id: req.params.id },
      data: validatedData
    });

    res.json({
      message: 'Equipment updated successfully',
      equipment
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Update equipment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete equipment (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const equipment = await prisma.equipment.findUnique({
      where: { id: req.params.id }
    });

    if (!equipment) {
      return res.status(404).json({ error: 'Equipment not found' });
    }

    // Soft delete - set isActive to false
    await prisma.equipment.update({
      where: { id: req.params.id },
      data: { isActive: false }
    });

    res.json({ message: 'Equipment deleted successfully' });

  } catch (error) {
    console.error('Delete equipment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;