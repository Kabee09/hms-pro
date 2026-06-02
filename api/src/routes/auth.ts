import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { requireAuth } from '../middleware/requireAuth';

const router = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
  dob: z.string().optional(),
  phone: z.string().optional(),
  bloodGroup: z.string().optional(),
  address: z.string().optional(),
});

// Patient self-registration
router.post('/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Validation error', issues: parsed.error.issues });
  }

  const { email, password, name, dob, phone, bloodGroup, address } = parsed.data;
  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: email.trim().toLowerCase(),
          passwordHash,
          role: 'PATIENT',
        },
      });

      const patient = await tx.patient.create({
        data: {
          userId: user.id,
          name: name.trim(),
          dob: dob ? new Date(dob) : new Date('1990-01-01'),
          phone: phone ?? 'N/A',
          email: email.trim().toLowerCase(),
          bloodGroup,
          address,
        },
      });

      return { userId: user.id, patientId: patient.id, name: patient.name, role: 'PATIENT' };
    });

    return res.status(201).json(result);
  } catch (err: any) {
    if (err?.code === 'P2002') {
      return res.status(409).json({ error: 'Email already in use' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Login for all roles
router.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Validation error' });
  }

  const { email, password } = parsed.data;

  try {
    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: '24h' }
    );

    // Get role-specific profile
    let profile: any = { id: user.id, email: user.email, role: user.role };

    if (user.role === 'PATIENT') {
      const patient = await prisma.patient.findUnique({ where: { userId: user.id } });
      if (patient) {
        profile.name = patient.name;
        profile.patientId = patient.id;
      }
    } else if (user.role === 'DOCTOR') {
      const doctor = await prisma.doctor.findUnique({ where: { userId: user.id } });
      if (doctor) {
        profile.name = doctor.name;
        profile.doctorId = doctor.id;
        profile.department = doctor.department;
        profile.specialty = doctor.specialty;
      }
    }

    return res.status(200).json({ token, user: profile });
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get current user profile
router.get('/me', requireAuth(), async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
    if (!user) return res.status(404).json({ error: 'Not found' });

    let profile: any = { id: user.id, email: user.email, role: user.role };

    if (user.role === 'PATIENT') {
      const patient = await prisma.patient.findUnique({ where: { userId: user.id } });
      if (patient) { profile.name = patient.name; profile.patientId = patient.id; }
    } else if (user.role === 'DOCTOR') {
      const doctor = await prisma.doctor.findUnique({ where: { userId: user.id } });
      if (doctor) { profile.name = doctor.name; profile.doctorId = doctor.id; }
    }

    return res.status(200).json(profile);
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
