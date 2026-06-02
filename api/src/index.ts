import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';

dotenv.config();

import authRouter from './routes/auth';
import adminRouter from './routes/admin';
import patientsRouter from './routes/patients';
import doctorsRouter from './routes/doctors';
import appointmentsRouter from './routes/appointments';
import prescriptionsRouter from './routes/prescriptions';
import inventoryRouter from './routes/inventory';
import invoicesRouter from './routes/invoices';
import notificationsRouter from './routes/notifications';
import { setIO } from './lib/socket';

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: { origin: 'http://localhost:5173', methods: ['GET', 'POST'] },
});

setIO(io);

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.get('/healthz', (_req, res) => res.json({ ok: true }));

app.use('/auth', authRouter);
app.use('/admin', adminRouter);
app.use('/patients', patientsRouter);
app.use('/doctors', doctorsRouter);
app.use('/appointments', appointmentsRouter);
app.use('/prescriptions', prescriptionsRouter);
app.use('/inventory', inventoryRouter);
app.use('/invoices', invoicesRouter);
app.use('/notifications', notificationsRouter);

io.on('connection', (socket) => {
  socket.on('join', (userId: string) => {
    socket.join(`user:${userId}`);
  });
  socket.on('joinRole', (role: string) => {
    socket.join(`role:${role}`);
  });
});

if (!process.env.JWT_SECRET) {
  console.error('Missing JWT_SECRET. Exiting.');
  process.exit(1);
}

const port = Number(process.env.API_PORT) || 4000;
httpServer.listen(port, () => {
  console.log(`🏥 HMS API running on http://localhost:${port}`);
});