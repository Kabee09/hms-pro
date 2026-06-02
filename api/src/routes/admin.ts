import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { requireAuth } from '../middleware/requireAuth';

const router = Router();

const createStaffSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['DOCTOR', 'PHARMACY', 'BILLING', 'ADMIN']),
  name: z.string().min(1),
  department: z.string().optional(),
  specialty: z.string().optional(),
  phone: z.string().optional(),
});

// Create any staff account (admin only)
router.post('/staff', requireAuth(['ADMIN']), async (req, res) => {
  const parsed = createStaffSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Validation error', issues: parsed.error.issues });
  }

  const { email, password, role, name, department, specialty, phone } = parsed.data;
  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: email.trim().toLowerCase(),
          passwordHash,
          role,
        },
      });

      if (role === 'DOCTOR') {
        const doctor = await tx.doctor.create({
          data: {
            userId: user.id,
            name: name.trim(),
            department: department ?? 'General',
            specialty: specialty ?? 'General',
            phone,
          },
        });
        return { userId: user.id, doctorId: doctor.id, name, role };
      }

      return { userId: user.id, name, role };
    });

    return res.status(201).json(result);
  } catch (err: any) {
    if (err?.code === 'P2002') {
      return res.status(409).json({ error: 'Email already in use' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all users
router.get('/users', requireAuth(['ADMIN']), async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true,
        doctor: { select: { name: true, department: true, specialty: true } },
        patient: { select: { name: true, phone: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return res.status(200).json(users);
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get dashboard stats
router.get('/stats', requireAuth(['ADMIN']), async (req, res) => {
  try {
    const [patients, doctors, appointments, invoices] = await Promise.all([
      prisma.patient.count(),
      prisma.doctor.count(),
      prisma.appointment.count(),
      prisma.invoice.aggregate({ _sum: { total: true } }),
    ]);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const todayAppointments = await prisma.appointment.count({
      where: { startDateTime: { gte: todayStart, lte: todayEnd } },
    });

    const pendingInvoices = await prisma.invoice.count({
      where: { status: { in: ['DRAFT', 'SENT'] } },
    });

    return res.status(200).json({
      totalPatients: patients,
      totalDoctors: doctors,
      totalAppointments: appointments,
      todayAppointments,
      totalRevenue: invoices._sum.total ?? 0,
      pendingInvoices,
    });
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
