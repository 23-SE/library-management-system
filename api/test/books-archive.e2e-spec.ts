import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { Role } from '@prisma/client';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Book archive (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let patronToken: string;
  let librarianToken: string;
  let genreId: number;
  let bookWithOpenRequestId: number;
  let archivedBookId: number;

  const password = 'password123';
  const patronEmail = 'e2e-archive-patron@example.com';
  const librarianEmail = 'e2e-archive-librarian@example.com';
  const genreSlug = 'e2e-archive-genre';
  const requestBookIsbn = '9781234567897';
  const archiveBookIsbn = '9781234567880';

  const server = () => app.getHttpServer();

  async function login(email: string): Promise<string> {
    const res = await request(server())
      .post('/auth/login')
      .send({ email, password })
      .expect(200);
    return res.body.access_token;
  }

  async function cleanup() {
    await prisma.user.deleteMany({
      where: { email: { in: [patronEmail, librarianEmail] } },
    });
    await prisma.book.deleteMany({
      where: { isbn: { in: [requestBookIsbn, archiveBookIsbn] } },
    });
    await prisma.genre.deleteMany({ where: { slug: genreSlug } });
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
      [patronEmail, 'E2E Archive Patron'],
      [librarianEmail, 'E2E Archive Librarian'],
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
      data: { name: 'E2E Archive Genre', slug: genreSlug },
    });
    genreId = genre.id;

    const bookWithOpenRequest = await prisma.book.create({
      data: {
        title: 'E2E Book With Open Request',
        author: 'Test Author',
        isbn: requestBookIsbn,
        genreId,
      },
    });
    const archivedBook = await prisma.book.create({
      data: {
        title: 'E2E Archived Book',
        author: 'Test Author',
        isbn: archiveBookIsbn,
        genreId,
      },
    });
    bookWithOpenRequestId = bookWithOpenRequest.id;
    archivedBookId = archivedBook.id;

    const patron = await prisma.user.findUniqueOrThrow({
      where: { email: patronEmail },
    });
    await prisma.borrowRequest.create({
      data: {
        userId: patron.id,
        bookId: bookWithOpenRequestId,
        bookTitle: bookWithOpenRequest.title,
        bookAuthor: bookWithOpenRequest.author,
        status: 'REQUESTED',
      },
    });

    patronToken = await login(patronEmail);
    librarianToken = await login(librarianEmail);
  });

  afterAll(async () => {
    await cleanup();
    await app.close();
  });

  it('rejects removing a book with an open borrow request (409)', () => {
    return request(server())
      .delete(`/books/${bookWithOpenRequestId}`)
      .set('Authorization', `Bearer ${librarianToken}`)
      .expect(409);
  });

  it('rejects borrowing a book after it has been archived', async () => {
    await request(server())
      .delete(`/books/${archivedBookId}`)
      .set('Authorization', `Bearer ${librarianToken}`)
      .expect(200);

    await request(server())
      .post('/borrow-requests')
      .set('Authorization', `Bearer ${patronToken}`)
      .send({ bookId: archivedBookId })
      .expect(404);
  });
});
