import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const genres = [
  { name: 'Fiction', slug: 'fiction' },
  { name: 'Science', slug: 'science' },
  { name: 'Technology', slug: 'technology' },
  { name: 'History', slug: 'history' },
];

const books = [
  { title: 'To Kill a Mockingbird', author: 'Harper Lee', isbn: '9780061120084', genre: 'fiction', copies: 3 },
  { title: 'Nineteen Eighty-Four', author: 'George Orwell', isbn: '9780451524935', genre: 'fiction', copies: 4 },
  { title: 'Things Fall Apart', author: 'Chinua Achebe', isbn: '9780385474542', genre: 'fiction', copies: 2 },
  { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', isbn: '9780743273565', genre: 'fiction', copies: 3 },
  { title: 'Half of a Yellow Sun', author: 'Chimamanda Ngozi Adichie', isbn: '9781400095209', genre: 'fiction', copies: 2 },
  { title: 'A Brief History of Time', author: 'Stephen Hawking', isbn: '9780553380163', genre: 'science', copies: 3 },
  { title: 'Cosmos', author: 'Carl Sagan', isbn: '9780345539434', genre: 'science', copies: 2 },
  { title: 'The Selfish Gene', author: 'Richard Dawkins', isbn: '9780198788607', genre: 'science', copies: 2 },
  { title: 'Silent Spring', author: 'Rachel Carson', isbn: '9780618249060', genre: 'science', copies: 1 },
  { title: 'Astrophysics for People in a Hurry', author: 'Neil deGrasse Tyson', isbn: '9780393609394', genre: 'science', copies: 4 },
  { title: 'Clean Code', author: 'Robert C. Martin', isbn: '9780132350884', genre: 'technology', copies: 5 },
  { title: 'The Pragmatic Programmer', author: 'Andrew Hunt and David Thomas', isbn: '9780135957059', genre: 'technology', copies: 3 },
  { title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', isbn: '9781449373320', genre: 'technology', copies: 3 },
  { title: 'Introduction to Algorithms', author: 'Thomas H. Cormen', isbn: '9780262046305', genre: 'technology', copies: 2 },
  { title: 'Refactoring', author: 'Martin Fowler', isbn: '9780134757599', genre: 'technology', copies: 2 },
  { title: 'Sapiens', author: 'Yuval Noah Harari', isbn: '9780062316097', genre: 'history', copies: 4 },
  { title: 'Guns, Germs, and Steel', author: 'Jared Diamond', isbn: '9780393317558', genre: 'history', copies: 2 },
  { title: 'The Diary of a Young Girl', author: 'Anne Frank', isbn: '9780553296983', genre: 'history', copies: 3 },
  { title: 'Long Walk to Freedom', author: 'Nelson Mandela', isbn: '9780316548182', genre: 'history', copies: 2 },
  { title: "A People's History of the United States", author: 'Howard Zinn', isbn: '9780062397348', genre: 'history', copies: 1 },
];

const spaces = [
  { name: 'Study Room A', capacity: 4 },
  { name: 'Study Room B', capacity: 6 },
];

async function main() {
  // 1. Delete old placeholder rows first
  await prisma.book.deleteMany({
    where: { isbn: { startsWith: '978-1-000-' } },
  });

  // 2. Seed genres
  const genreIds: Record<string, number> = {};
  for (const g of genres) {
    const row = await prisma.genre.upsert({
      where: { slug: g.slug },
      update: {},
      create: g,
    });
    genreIds[g.slug] = row.id;
  }

  // 3. Seed books
  for (const b of books) {
    await prisma.book.upsert({
      where: { isbn: b.isbn },
      update: {},
      create: {
        title: b.title,
        author: b.author,
        isbn: b.isbn,
        totalCopies: b.copies,
        availableCopies: b.copies,
        genreId: genreIds[b.genre],
      },
    });
  }

  // 4. Seed spaces
  for (const s of spaces) {
    await prisma.space.upsert({
      where: { name: s.name },
      update: {},
      create: s,
    });
  }

  const [g, b, sp] = await Promise.all([
    prisma.genre.count(),
    prisma.book.count(),
    prisma.space.count(),
  ]);
  console.log(`Seeded: ${g} genres, ${b} books, ${sp} spaces`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
