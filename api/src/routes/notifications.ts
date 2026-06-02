import { Router } from 'express';
import prisma from '../lib/prisma';
import { requireAuth } from '../middleware/requireAuth';

const router = Router();

// Get notifications for current user
router.get('/', requireAuth(), async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user!.userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    return res.status(200).json(notifications);
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Mark as read
router.patch('/:id/read', requireAuth(), async (req, res) => {
  try {
    const notification = await prisma.notification.update({
      where: { id: Number(req.params.id) },
      data: { read: true },
    });
    return res.status(200).json(notification);
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Mark all as read
router.patch('/read-all', requireAuth(), async (req, res) => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user!.userId, read: false },
      data: { read: true },
    });
    return res.status(200).json({ message: 'All marked as read' });
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
