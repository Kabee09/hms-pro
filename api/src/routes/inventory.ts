import { Router } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { requireAuth } from '../middleware/requireAuth';

const router = Router();

router.get('/', requireAuth(['ADMIN', 'PHARMACY', 'DOCTOR']), async (req, res) => {
  try {
    const inventory = await prisma.inventory.findMany({ orderBy: { drugName: 'asc' } });
    return res.status(200).json(inventory);
  } catch { return res.status(500).json({ error: 'Internal server error' }); }
});

router.post('/', requireAuth(['ADMIN', 'PHARMACY']), async (req, res) => {
  try {
    const { drugName, strength, form, lot, expiry, qtyOnHand, reorderLevel, unitPrice } = req.body;
    const item = await prisma.inventory.create({
      data: { drugName, strength, form, lot, expiry: new Date(expiry), qtyOnHand, reorderLevel, unitPrice: unitPrice ?? 0 },
    });
    return res.status(201).json(item);
  } catch { return res.status(500).json({ error: 'Internal server error' }); }
});

router.patch('/:id', requireAuth(['ADMIN', 'PHARMACY']), async (req, res) => {
  try {
    const item = await prisma.inventory.update({ where: { id: Number(req.params.id) }, data: req.body });
    return res.status(200).json(item);
  } catch { return res.status(500).json({ error: 'Internal server error' }); }
});

router.delete('/:id', requireAuth(['ADMIN']), async (req, res) => {
  try {
    await prisma.inventory.delete({ where: { id: Number(req.params.id) } });
    return res.status(200).json({ message: 'Deleted' });
  } catch { return res.status(500).json({ error: 'Internal server error' }); }
});

export default router;