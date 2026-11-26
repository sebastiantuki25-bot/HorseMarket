import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { prisma } from './prisma.js';
import authRoutes from './routes/auth.js';
import horseRoutes from './routes/horses.js';

const app = express();
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173').split(',').map((x) => x.trim());

app.use(helmet());
app.use(cors({ origin: (origin, callback) => {
  if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) return callback(null, true);
  return callback(new Error('Origen no permitido por CORS'));
} }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ ok: true, message: 'HorseMarket API funcionando 🐎' });
});
app.use('/api/auth', authRoutes);
app.use('/api/horses', horseRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Ocurrió un error en el servidor.' });
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`HorseMarket API escuchando en el puerto ${port}`));

process.on('SIGINT', async () => { await prisma.$disconnect(); process.exit(0); });
process.on('SIGTERM', async () => { await prisma.$disconnect(); process.exit(0); });
