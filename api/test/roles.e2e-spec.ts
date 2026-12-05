import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { Role } from '@prisma/client';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Books role checks (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let patronToken: string;
  let librarianToken: string;

  const password = 'password123';
  const patronEmail = 'e2e-patron@example.com';
  const librarianEmail = 'e2e-librarian@example.com';

  async function login(email: string): Promise<string> {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password })
      .expect(200);
    return res.body.access_token;
  }

  beforeAll(async () => {
    // never run against a shared or production database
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

    await prisma.user.deleteMany({
      where: { email: { in: [patronEmail, librarianEmail] } },
    });

    for (const [email, name] of [
      [patronEmail, 'E2E Patron'],
      [librarianEmail, 'E2E Librarian'],
    ]) {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({ email, name, password })
        .expect(201);
    }

    // register only creates patrons, so promote one directly
    await prisma.user.update({
      where: { email: librarianEmail },
      data: { role: Role.LIBRARIAN },
    });

    patronToken = await login(patronEmail);
    librarianToken = await login(librarianEmail);
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email: { in: [patronEmail, librarianEmail] } },
    });
    await app.close();
  });

  it('GET /books is public', () => {
    return request(app.getHttpServer()).get('/books').expect(200);
  });

  it('POST /books without a token returns 401', () => {
    return request(app.getHttpServer())
      .post('/books')
      .send({ title: 'Test Book' })
      .expect(401);
  });

  it('POST /books with a patron token returns 403', () => {
    return request(app.getHttpServer())
      .post('/books')
      .set('Authorization', `Bearer ${patronToken}`)
      .send({ title: 'Test Book' })
      .expect(403);
  });

  it('POST /books with a librarian token passes the guard', () => {
    // empty body fails validation (400), which proves the guard let us through
    return request(app.getHttpServer())
      .post('/books')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({})
      .expect(400);
  });
});