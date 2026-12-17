import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { Role } from '@prisma/client';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Bookings (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let patronToken: string;
  let otherPatronToken: string;
  let librarianToken: string;
  let patronId: number;
  let spaceId: number;

  const password = 'password123';
  const patronEmail = 'e2e-bookings-patron@example.com';
  const otherPatronEmail = 'e2e-bookings-other-patron@example.com';
  const librarianEmail = 'e2e-bookings-librarian@example.com';
  const spaceName = 'E2E Bookings Space';
  const date = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const server = () => app.getHttpServer();

  async function login(email: string): Promise<string> {
    const res = await request(server())
      .post('/auth/login')
      .send({ email, password })
      .expect(200);
    return res.body.access_token;
  }

  function createBooking(
    token: string,
    startTime: string,
    endTime: string,
  ){
    return request(server())
      .post('/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ spaceId, date, startTime, endTime });
  }

  async function cleanup() {
    await prisma.user.deleteMany({
      where: {
        email: { in: [patronEmail, otherPatronEmail, librarianEmail] },
      },
    });
    await prisma.space.deleteMany({ where: { name: spaceName } });
  }

  beforeAll(async () => {
    if (!process.env.DATABASE_URL?.includes('localhost')) {
      throw new Error('Set DATABASE_URL to a local test database first');
    }

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
    prisma = app.get(PrismaService);

    await cleanup();

    for (const [email, name] of [
      [patronEmail, 'E2E Bookings Patron'],
      [otherPatronEmail, 'E2E Other Bookings Patron'],
      [librarianEmail, 'E2E Bookings Librarian'],
    ]) {
      await request(server())
        .post('/auth/register')
        .send({ email, name, password })
        .expect(201);
    }

    await prisma.user.update({
      where: { email: librarianEmail },
      data: { role: Role.LIBRARIAN },
    });
    patronId = (
      await prisma.user.findUniqueOrThrow({ where: { email: patronEmail } })
    ).id;
    spaceId = (
      await prisma.space.create({
        data: { name: spaceName, capacity: 4 },
      })
    ).id;

    patronToken = await login(patronEmail);
    otherPatronToken = await login(otherPatronEmail);
    librarianToken = await login(librarianEmail);
  });

  afterAll(async () => {
    await cleanup();
    await app.close();
  });

  it('rejects a booking without a token (401)', () => {
    return request(server())
      .post('/bookings')
      .send({ spaceId, date, startTime: '10:00', endTime: '11:00' })
      .expect(401);
  });

  it('creates valid bookings, rejects overlaps, and allows adjacent slots', async () => {
    await createBooking(patronToken, '10:00', '11:00').expect(201);
    await createBooking(patronToken, '10:30', '11:30').expect(409);
    await createBooking(patronToken, '11:00', '12:00').expect(201);
  });

  it('GET /bookings/mine returns only the caller\'s bookings', async () => {
    await createBooking(patronToken, '12:00', '13:00').expect(201);
    
    const otherBooking = await createBooking(
      otherPatronToken,
      '13:00',
      '14:00',
    ).expect(201);
    expect(otherBooking.body.userId).not.toBe(patronId);

    const res = await request(server())
      .get('/bookings/mine')
      .set('Authorization', `Bearer ${patronToken}`)
      .expect(200);

    expect(res.body.length).toBeGreaterThan(0);
    expect(
      res.body.every((booking: { userId: number }) => booking.userId === patronId),
    ).toBe(true);
    expect(res.body.map((booking: { id: number }) => booking.id)).not.toContain(
      otherBooking.body.id,
    );
  });

  it('restricts GET /bookings to librarians', async () => {
    await request(server()).get('/bookings').expect(401);
    await request(server())
      .get('/bookings')
      .set('Authorization', `Bearer ${patronToken}`)
      .expect(403);
    await request(server())
      .get('/bookings')
      .set('Authorization', `Bearer ${librarianToken}`)
      .expect(200);
  });
});
