import { Router } from 'express';
import { prisma } from '../prisma.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
const fields = ['name', 'breed', 'age', 'sex', 'price', 'location', 'description', 'imageUrl', 'whatsapp', 'status'];

function cleanHorse(body) {
  const data = {};
  for (const key of fields) if (body[key] !== undefined) data[key] = body[key];
  if (data.name !== undefined) data.name = String(data.name).trim();
  if (data.breed !== undefined) data.breed = String(data.breed).trim();
  if (data.location !== undefined) data.location = String(data.location).trim();
  if (data.description !== undefined) data.description = String(data.description).trim();
  if (data.age !== undefined) data.age = Number(data.age);
  if (data.price !== undefined) data.price = Number(data.price);
  if (data.imageUrl === '') data.imageUrl = null;
  if (data.whatsapp === '') data.whatsapp = null;
  return data;
}

function validate(data, partial = false) {
  const required = ['name', 'breed', 'age', 'sex', 'price', 'location', 'description'];
  if (!partial && required.some((key) => data[key] === undefined || data[key] === '')) return 'Completa todos los campos obligatorios.';
  if (data.age !== undefined && (!Number.isInteger(data.age) || data.age < 0 || data.age > 50)) return 'La edad debe ser un número entre 0 y 50.';
  if (data.price !== undefined && (!Number.isFinite(data.price) || data.price < 0)) return 'El precio no es válido.';
  if (data.status !== undefined && !['AVAILABLE', 'SOLD'].includes(data.status)) return 'Estado no válido.';
  return null;
}

router.get('/', async (req, res) => {
  const { search = '', sex, status = 'AVAILABLE' } = req.query;
  const where = {};
  if (status !== 'ALL') where.status = status;
  if (sex && sex !== 'ALL') where.sex = sex;
  if (search.trim()) {
    where.OR = ['name', 'breed', 'location'].map((field) => ({ [field]: { contains: search.trim(), mode: 'insensitive' } }));
  }
  const horses = await prisma.horse.findMany({ where, orderBy: { createdAt: 'desc' } });
  res.json(horses);
});

router.get('/:id', async (req, res) => {
  const horse = await prisma.horse.findUnique({ where: { id: Number(req.params.id) } });
  if (!horse) return res.status(404).json({ message: 'Caballo no encontrado.' });
  res.json(horse);
});

router.post('/', requireAdmin, async (req, res) => {
  const data = cleanHorse(req.body);
  const error = validate(data);
  if (error) return res.status(400).json({ message: error });
  const horse = await prisma.horse.create({ data });
  res.status(201).json(horse);
});

router.put('/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const data = cleanHorse(req.body);
  const error = validate(data, true);
  if (error) return res.status(400).json({ message: error });
  try {
    const horse = await prisma.horse.update({ where: { id }, data });
    res.json(horse);
  } catch {
    res.status(404).json({ message: 'Caballo no encontrado.' });
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await prisma.horse.delete({ where: { id: Number(req.params.id) } });
    res.json({ message: 'Publicación eliminada.' });
  } catch {
    res.status(404).json({ message: 'Caballo no encontrado.' });
  }
});

export default router;
