import { Router } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { requireAuth } from '../middleware/requireAuth';

const router = Router();

const patientSchema = z.object({
  name: z.string().min(1),
  dob: z.string(),
  phone: z.string(),
  email: z.string().email(),
  bloodGroup: z.string().optional(),
  allergies: z.string().optional(),
  address: z.string().optional(),
});

// Get all patients (admin/doctor/billing) or own profile (patient)
router.get('/', requireAuth(), async (req, res) => {
  try {
    const { role, userId } = req.user!;

    if (role === 'PATIENT') {
      const patient = await prisma.patient.findUnique({
        where: { userId },
        include: {
          appointments: {
            include: { doctor: { select: { name: true, specialty: true } } },
            orderBy: { startDateTime: 'desc' },
            take: 5,
          },
          prescriptions: {
            orderBy: { createdAt: 'desc' },
            take: 5,
          },
          invoices: {
            orderBy: { createdAt: 'desc' },
            take: 5,
          },
        },
      });
      return res.status(200).json(patient ? [patient] : []);
    }

    const patients = await prisma.patient.findMany({
      include: {
        user: { select: { email: true, createdAt: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return res.status(200).json(patients);
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single patient
router.get('/:id', requireAuth(['ADMIN', 'DOCTOR', 'BILLING']), async (req, res) => {
  try {
    const patient = await prisma.patient.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        appointments: {
          include: { doctor: { select: { name: true, specialty: true } } },
          orderBy: { startDateTime: 'desc' },
        },
        encounters: {
          include: { doctor: { select: { name: true } } },
          orderBy: { date: 'desc' },
        },
        prescriptions: {
          include: { doctor: { select: { name: true } } },
          orderBy: { createdAt: 'desc' },
        },
        invoices: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!patient) return res.status(404).json({ error: 'Not found' });
    return res.status(200).json(patient);
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Update patient
router.patch('/:id', requireAuth(['ADMIN', 'DOCTOR']), async (req, res) => {
  try {
    const patient = await prisma.patient.update({
      where: { id: Number(req.params.id) },
      data: req.body,
    });
    return res.status(200).json(patient);
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
