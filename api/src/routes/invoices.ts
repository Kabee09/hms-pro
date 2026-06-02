import { Router } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { requireAuth } from '../middleware/requireAuth';

const router = Router();

const invoiceSchema = z.object({
  patientId: z.number(),
  itemsJson: z.string(),
  subtotal: z.number(),
  tax: z.number(),
  total: z.number(),
  dueDate: z.string().optional(),
});

router.get('/', requireAuth(), async (req, res) => {
  try {
    const { role, userId } = req.user!;
    let where: any = {};
    if (role === 'PATIENT') {
      const patient = await prisma.patient.findUnique({ where: { userId } });
      if (!patient) return res.status(404).json({ error: 'Not found' });
      where.patientId = patient.id;
    }
    const invoices = await prisma.invoice.findMany({
      where,
      include: { patient: { select: { name: true, email: true, phone: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return res.status(200).json(invoices);
  } catch { return res.status(500).json({ error: 'Internal server error' }); }
});

router.post('/', requireAuth(['ADMIN', 'BILLING']), async (req, res) => {
  const parsed = invoiceSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Validation error' });
  try {
    const invoice = await prisma.invoice.create({
      data: {
        patientId: parsed.data.patientId,
        itemsJson: parsed.data.itemsJson,
        subtotal: parsed.data.subtotal,
        tax: parsed.data.tax,
        total: parsed.data.total,
        dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : undefined,
        status: 'DRAFT',
      },
      include: { patient: { select: { name: true, userId: true } } },
    });
    if (invoice.patient?.userId) {
      await prisma.notification.create({
        data: {
          userId: invoice.patient.userId,
          type: 'INVOICE',
          message: `New invoice of $${parsed.data.total.toFixed(2)} has been generated.`,
        },
      });
    }
    return res.status(201).json(invoice);
  } catch { return res.status(500).json({ error: 'Internal server error' }); }
});

router.patch('/:id', requireAuth(['ADMIN', 'BILLING']), async (req, res) => {
  try {
    const invoice = await prisma.invoice.update({
      where: { id: Number(req.params.id) },
      data: {
        status: req.body.status,
        paidAt: req.body.status === 'PAID' ? new Date() : undefined,
      },
    });
    return res.status(200).json(invoice);
  } catch { return res.status(500).json({ error: 'Internal server error' }); }
});

export default router;
