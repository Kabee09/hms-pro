import { Router } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { requireAuth } from '../middleware/requireAuth';
import { emitToUser, emitToAll } from '../lib/socket';
import { sendEmail, appointmentConfirmationEmail } from '../services/email';

const router = Router();

const appointmentSchema = z.object({
  patientId: z.number(),
  doctorId: z.number(),
  startDateTime: z.string(),
  endDateTime: z.string(),
  reason: z.string().optional(),
  notes: z.string().optional(),
});

router.get('/', requireAuth(), async (req, res) => {
  try {
    const { role, userId } = req.user!;
    let where: any = {};

    if (role === 'PATIENT') {
      const patient = await prisma.patient.findUnique({ where: { userId } });
      if (!patient) return res.status(404).json({ error: 'Patient not found' });
      where.patientId = patient.id;
    } else if (role === 'DOCTOR') {
      const doctor = await prisma.doctor.findUnique({ where: { userId } });
      if (!doctor) return res.status(404).json({ error: 'Doctor not found' });
      where.doctorId = doctor.id;
    }

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        patient: { select: { id: true, name: true, phone: true, email: true } },
        doctor: { select: { id: true, name: true, specialty: true, department: true } },
      },
      orderBy: { startDateTime: 'desc' },
    });

    return res.status(200).json(appointments);
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/', requireAuth(['ADMIN', 'DOCTOR', 'PATIENT']), async (req, res) => {
  const parsed = appointmentSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Validation error' });
  }

  try {
    const appointment = await prisma.appointment.create({
      data: {
        patientId: parsed.data.patientId,
        doctorId: parsed.data.doctorId,
        startDateTime: new Date(parsed.data.startDateTime),
        endDateTime: new Date(parsed.data.endDateTime),
        status: 'BOOKED',
        reason: parsed.data.reason,
        notes: parsed.data.notes,
      },
      include: {
        patient: { select: { name: true, userId: true, email: true } },
        doctor: { select: { name: true, specialty: true, userId: true } },
      },
    });

    const dateStr = new Date(parsed.data.startDateTime).toLocaleString();

    // Notify patient
    if (appointment.patient.userId) {
      const notification = await prisma.notification.create({
        data: {
          userId: appointment.patient.userId,
          type: 'APPOINTMENT',
          message: `Appointment booked with Dr. ${appointment.doctor.name} on ${dateStr}`,
        },
      });
      emitToUser(appointment.patient.userId, 'notification', notification);

      // Send email
      await sendEmail(
        appointment.patient.email,
        'Appointment Confirmed — HMS Pro',
        appointmentConfirmationEmail(appointment.patient.name, appointment.doctor.name, dateStr)
      );
    }

    // Notify doctor
    if (appointment.doctor.userId) {
      const notification = await prisma.notification.create({
        data: {
          userId: appointment.doctor.userId,
          type: 'APPOINTMENT',
          message: `New appointment with ${appointment.patient.name} on ${dateStr}`,
        },
      });
      emitToUser(appointment.doctor.userId, 'notification', notification);
    }

    emitToAll('appointmentCreated', appointment);

    return res.status(201).json(appointment);
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.patch('/:id', requireAuth(['ADMIN', 'DOCTOR']), async (req, res) => {
  const { id } = req.params;
  const { status, notes } = req.body;

  try {
    const appointment = await prisma.appointment.update({
      where: { id: Number(id) },
      data: { status, notes },
      include: {
        patient: { select: { name: true, userId: true, email: true } },
        doctor: { select: { name: true } },
      },
    });

    if (appointment.patient.userId) {
      const notification = await prisma.notification.create({
        data: {
          userId: appointment.patient.userId,
          type: 'APPOINTMENT',
          message: `Your appointment with Dr. ${appointment.doctor.name} is now ${status}`,
        },
      });
      emitToUser(appointment.patient.userId, 'notification', notification);
    }

    emitToAll('appointmentUpdated', appointment);

    return res.status(200).json(appointment);
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/:id', requireAuth(['ADMIN']), async (req, res) => {
  try {
    await prisma.appointment.delete({ where: { id: Number(req.params.id) } });
    emitToAll('appointmentDeleted', { id: Number(req.params.id) });
    return res.status(200).json({ message: 'Deleted' });
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;