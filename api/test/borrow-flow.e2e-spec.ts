import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { Role } from '@prisma/client';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Borrow flow (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let patronToken: string;
  let librarianToken: string;
  let bookId: number;
  let genreId: number;
  let requestId: number;

  const password = 'password123';
  const patronEmail = 'e2e-borrow-patron@example.com';
  const librarianEmail = 'e2e-borrow-librarian@example.com';
  const isbn = 'E2E-BORROW-0001';
  const genreSlug = 'e2e-borrow-genre';

  const server = () => app.getHttpServer();
  const copies = async () =>
    (await prisma.book.findUniqueOrThrow({ where: { id: bookId } })).availableCopies;

  async function login(email: string): Promise<string> {
    const res = await request(server())
      .post('/auth/login')
      .send({ email, password })
      .expect(200);
    return res.body.access_token;
  }

  async function cleanup() {
    // deleting users cascades to their borrow requests
    await prisma.user.deleteMany({
      where: { email: { in: [patronEmail, librarianEmail] } },
    });
    await prisma.book.deleteMany({ where: { isbn } });
    await prisma.genre.deleteMany({ where: { slug: genreSlug } });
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

    await cleanup();

    for (const [email, name] of [
      [patronEmail, 'E2E Borrow Patron'],
      [librarianEmail, 'E2E Borrow Librarian'],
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

    const genre = await prisma.genre.create({
      data: { name: 'E2E Borrow Genre', slug: genreSlug },
    });
    genreId = genre.id;
    const book = await prisma.book.create({
      data: {
        title: 'E2E Borrow Book',
        author: 'Test Author',
        isbn,
        totalCopies: 1,
        availableCopies: 1,
        genreId,
      },
    });
    bookId = book.id;

    patronToken = await login(patronEmail);
    librarianToken = await login(librarianEmail);
  });

  afterAll(async () => {
    await cleanup();
    await app.close();
  });

  it('rejects a request without a token (401)', () => {
    return request(server())
      .post('/borrow-requests')
      .send({ bookId })
      .expect(401);
  });

  it('lets a patron request a book, with title and author taken from the database', async () => {
    const res = await request(server())
      .post('/borrow-requests')
      .set('Authorization', `Bearer ${patronToken}`)
      .send({ bookId })
      .expect(201);

    expect(res.body.status).toBe('REQUESTED');
    expect(res.body.bookTitle).toBe('E2E Borrow Book');
    requestId = res.body.id;
    expect(await copies()).toBe(1); // requesting does not take a copy
  });

  it('blocks a duplicate active request (409)', () => {
    return request(server())
      .post('/borrow-requests')
      .set('Authorization', `Bearer ${patronToken}`)
      .send({ bookId })
      .expect(409);
  });

  it('does not let a patron change a status (403)', () => {
    return request(server())
      .patch(`/borrow-requests/${requestId}`)
      .set('Authorization', `Bearer ${patronToken}`)
      .send({ status: 'APPROVED' })
      .expect(403);
  });

  it('approving takes a copy and sets a due date', async () => {
    const res = await request(server())
      .patch(`/borrow-requests/${requestId}`)
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ status: 'APPROVED' })
      .expect(200);

    expect(res.body.status).toBe('APPROVED');
    expect(res.body.dueDate).toBeTruthy();
    expect(await copies()).toBe(0);
  });

  it('refuses to approve a second request when no copies are left (409)', async () => {
    const second = await request(server())
      .post('/borrow-requests')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ bookId })
      .expect(201);

    await request(server())
      .patch(`/borrow-requests/${second.body.id}`)
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ status: 'APPROVED' })
      .expect(409);

    expect(await copies()).toBe(0); // the failed approval did not change the count
  });

  it('rejects an invalid transition, APPROVED to RETURNED (400)', () => {
    return request(server())
      .patch(`/borrow-requests/${requestId}`)
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ status: 'RETURNED' })
      .expect(400);
  });

  it('borrowing then returning gives the copy back', async () => {
    await request(server())
      .patch(`/borrow-requests/${requestId}`)
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ status: 'BORROWED' })
      .expect(200);
    expect(await copies()).toBe(0);

    const res = await request(server())
      .patch(`/borrow-requests/${requestId}`)
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ status: 'RETURNED' })
      .expect(200);

    expect(res.body.status).toBe('RETURNED');
    expect(res.body.returnDate).toBeTruthy();
    expect(res.body.fineAmount).toBe(0); // returned before the due date
    expect(await copies()).toBe(1);
  });

  it('shows the finished request in the patron\'s own list', async () => {
    const res = await request(server())
      .get('/borrow-requests/mine')
      .set('Authorization', `Bearer ${patronToken}`)
      .expect(200);

    const mine = res.body.find((r: { id: number }) => r.id === requestId);
    expect(mine.status).toBe('RETURNED');
  });
});