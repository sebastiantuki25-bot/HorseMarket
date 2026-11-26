
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error('Configura ADMIN_EMAIL y ADMIN_PASSWORD en backend/.env');
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.admin.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, passwordHash },
  });

  const horses = [
    {
      name: 'Lucero',
      breed: 'Criollo colombiano',
      age: 6,
      sex: 'Macho',
      price: 12500000,
      location: 'Medellín, Antioquia',
      description: 'Caballo tranquilo, bien cuidado y acostumbrado al manejo. Ideal para paseo.',
      imageUrl: 'https://tse1.mm.bing.net/th/id/OIP.a-qIw9KTihygkV3Pu5QRnwHaE8?r=0&rs=1&pid=ImgDetMain&o=7&rm=3',
      whatsapp: '573001234567',
    },
    {
      name: 'Canela',
      breed: 'Paso fino',
      age: 4,
      sex: 'Hembra',
      price: 18000000,
      location: 'Rionegro, Antioquia',
      description: 'Yegua de buen temperamento, excelente presentación y buen estado de salud.',
      imageUrl: 'https://i.ytimg.com/vi/ewIw51dgRzU/hq720_2.jpg?sqp=-oaymwEYCMAEENAFSFryq4qpAwoIARUAAIhC0AEB&rs=AOn4CLBrW4xHh91Df0_f2lq0vX88mYET-g',
      whatsapp: '573001234567',
    },
    {
      name: 'Relámpago',
      breed: 'Cuarto de milla',
      age: 5,
      sex: 'Macho',
      price: 22000000,
      location: 'Guarne, Antioquia',
      description: 'Caballo fuerte y ágil, de buena presencia y acostumbrado al trabajo en campo.',
      imageUrl: 'https://1news.az/images/2019/05/10/20190510034336792/753767.jpg?2021-02-17+09:23:32',
      whatsapp: '573001234567',
    },
    {
      name: 'Tormento',
      breed: 'Frisón',
      age: 7,
      sex: 'Macho',
      price: 35000000,
      location: 'La Ceja, Antioquia',
      description: 'Caballo de elegante apariencia, pelaje negro y porte imponente.',
      imageUrl: 'https://i.pinimg.com/474x/41/70/09/41700904301d60e17d5ab77926a6fe4f.jpg',
      whatsapp: '573001234567',
    },
    {
      name: 'Centella',
      breed: 'Árabe',
      age: 3,
      sex: 'Hembra',
      price: 28000000,
      location: 'Marinilla, Antioquia',
      description: 'Yegua joven, elegante y de buena condición física. Ideal para quienes buscan un ejemplar especial.',
      imageUrl: 'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&w=1200&q=80',
      whatsapp: '573001234567',
    },
  ];

  for (const horse of horses) {
    const existingHorse = await prisma.horse.findFirst({
      where: { name: horse.name }
    });

    if (existingHorse) {
      await prisma.horse.update({
        where: { id: existingHorse.id },
        data: {
          imageUrl: horse.imageUrl
        }
      });
    } else {
      await prisma.horse.create({
        data: horse
      });
    }
  }

  console.log('Administrador listo.');
  console.log('Caballos de ejemplo verificados y agregados.');
  console.log(`Total de caballos en la base de datos: ${await prisma.horse.count()}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => prisma.$disconnect());
