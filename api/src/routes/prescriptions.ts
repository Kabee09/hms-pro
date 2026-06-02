import { Router } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { requireAuth } from '../middleware/requireAuth';

const router = Router();

const prescriptionSchema = z.object({
  patientId: z.number(),
  itemsJson: z.string(),
  notes: z.string().optional(),
});

router.get('/', requireAuth(), async (req, res) => {
  try {
    const { role, userId } = req.user!;
    let where: any = {};

    if (role === 'DOCTOR') {
      const doctor = await prisma.doctor.findUnique({ where: { userId } });
      if (!doctor) return res.status(404).json({ error: 'Not found' });
      where.doctorId = doctor.id;
    } else if (role === 'PATIENT') {
      const patient = await prisma.patient.findUnique({ where: { userId } });
      if (!patient) return res.status(404).json({ error: 'Not found' });
      where.patientId = patient.id;
    } else if (role === 'PHARMACY') {
      where.status = { in: ['SIGNED', 'SENT'] };
    }

    const prescriptions = await prisma.prescription.findMany({
      where,
      include: {
        patient: { select: { name: true, phone: true } },
        doctor: { select: { name: true, specialty: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json(prescriptions);
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/', requireAuth(['DOCTOR']), async (req, res) => {
  const parsed = prescriptionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Validation error' });
  }

  try {
    const doctor = await prisma.doctor.findUnique({ where: { userId: req.user!.userId } });
    if (!doctor) return res.status(404).json({ error: 'Doctor not found' });

    const prescription = await prisma.prescription.create({
      data: {
        patientId: parsed.data.patientId,
        doctorId: doctor.id,
        itemsJson: parsed.data.itemsJson,
        notes: parsed.data.notes,
        status: 'DRAFT',
      },
      include: {
        patient: { select: { name: true } },
        doctor: { select: { name: true } },
      },
    });

    return res.status(201).json(prescription);
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.patch('/:id', requireAuth(['DOCTOR', 'PHARMACY']), async (req, res) => {
  try {
    const prescription = await prisma.prescription.update({
      where: { id: Number(req.params.id) },
      data: { status: req.body.status, notes: req.body.notes },
    });
    return res.status(200).json(prescription);
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;