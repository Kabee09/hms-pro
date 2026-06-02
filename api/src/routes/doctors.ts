import { Router } from 'express';
import prisma from '../lib/prisma';
import { requireAuth } from '../middleware/requireAuth';

const router = Router();

// Get all doctors
router.get('/', requireAuth(), async (req, res) => {
  try {
    const doctors = await prisma.doctor.findMany({
      include: {
        user: { select: { email: true } },
        _count: { select: { appointments: true } },
      },
      orderBy: { name: 'asc' },
    });
    return res.status(200).json(doctors);
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get doctor profile (own)
router.get('/me', requireAuth(['DOCTOR']), async (req, res) => {
  try {
    const doctor = await prisma.doctor.findUnique({
      where: { userId: req.user!.userId },
      include: {
        appointments: {
          where: { status: 'BOOKED' },
          include: { patient: { select: { name: true, phone: true } } },
          orderBy: { startDateTime: 'asc' },
          take: 10,
        },
        prescriptions: {
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: { patient: { select: { name: true } } },
        },
      },
    });
    if (!doctor) return res.status(404).json({ error: 'Not found' });
    return res.status(200).json(doctor);
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get doctor stats
router.get('/stats', requireAuth(['DOCTOR']), async (req, res) => {
  try {
    const doctor = await prisma.doctor.findUnique({ where: { userId: req.user!.userId } });
    if (!doctor) return res.status(404).json({ error: 'Not found' });

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const [todayAppts, totalAppts, totalPatients, pendingPrescriptions] = await Promise.all([
      prisma.appointment.count({
        where: { doctorId: doctor.id, startDateTime: { gte: todayStart, lte: todayEnd } },
      }),
      prisma.appointment.count({ where: { doctorId: doctor.id } }),
      prisma.appointment.groupBy({
        by: ['patientId'],
        where: { doctorId: doctor.id },
      }),
      prisma.prescription.count({
        where: { doctorId: doctor.id, status: { in: ['DRAFT', 'SIGNED'] } },
      }),
    ]);

    return res.status(200).json({
      todayAppointments: todayAppts,
      totalAppointments: totalAppts,
      totalPatients: totalPatients.length,
      pendingPrescriptions,
    });
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Update doctor
router.patch('/:id', requireAuth(['ADMIN', 'DOCTOR']), async (req, res) => {
  try {
    const doctor = await prisma.doctor.update({
      where: { id: Number(req.params.id) },
      data: req.body,
    });
    return res.status(200).json(doctor);
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
