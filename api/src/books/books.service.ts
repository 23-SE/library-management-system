import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { ListBooksDto } from './dto/list-books.dto';
import { PrismaService } from '../prisma/prisma.service';
import { handlePrismaError } from '../prisma/prisma-error.helper';

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  private async ensureGenreExists(genreId: number) {
    const genre = await this.prisma.genre.findUnique({ where: { id: genreId } });
    if (!genre) {
      throw new NotFoundException(`Genre ${genreId} does not exist`);
    }
  }

  private async resolveCoverUrl(isbn?: string, title?: string, author?: string): Promise<string | null> {
    const cleanIsbn = isbn?.replace(/[^0-9X]/gi, '');
    if (cleanIsbn) {
      const isbnUrl = `https://covers.openlibrary.org/b/isbn/${encodeURIComponent(cleanIsbn)}-M.jpg?default=false`;
      try {
        const res = await fetch(isbnUrl, {
          method: 'HEAD',
          signal: AbortSignal.timeout(3000),
        });
        if (res.ok) return isbnUrl;
      } catch {
        // Fall through to title/author search
      }
    }

    if (!title) return null;

    try {
      const params = new URLSearchParams({
        title,
        ...(author ? { author } : {}),
        fields: 'cover_i',
        limit: '1',
      });
      const res = await fetch(`https://openlibrary.org/search.json?${params}`, {
        signal: AbortSignal.timeout(3000),
      });
      if (!res.ok) return null;
      const data = await res.json();
      const coverId = data.docs?.[0]?.cover_i;
      return coverId ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg` : null;
    } catch {
      return null;
    }
  }

  async create(dto: CreateBookDto) {
    await this.ensureGenreExists(dto.genreId);

    const total = dto.totalCopies ?? 1;
    const coverUrl = dto.coverUrl ?? (await this.resolveCoverUrl(dto.isbn, dto.title, dto.author));

    return this.prisma.book
      .create({
        data: {
          ...dto,
          coverUrl,
          totalCopies: total,
          availableCopies: total,
        },
        include: { genre: true },
      })
      .catch((error) => handlePrismaError(error, 'Book'));
  }

  async findAll(query: ListBooksDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.BookWhereInput = { isActive: true };

    if (query.genreId !== undefined) {
      where.genreId = query.genreId;
    }

    if (query.search?.trim()) {
      const term = query.search.trim();
      where.OR = [
        { title: { contains: term, mode: 'insensitive' } },
        { author: { contains: term, mode: 'insensitive' } },
      ];
    }

    const orderBy: Prisma.BookOrderByWithRelationInput =
      query.sortBy === 'title'
        ? { title: 'asc' }
        : query.sortBy === 'author'
          ? { author: 'asc' }
          : { createdAt: 'desc' };

    const [data, total] = await Promise.all([
      this.prisma.book.findMany({
        where,
        skip,
        take: limit,
        include: { genre: true },
        orderBy,
      }),
      this.prisma.book.count({ where }),
    ]);

    return { data, total, page, limit };
  }

  async findOne(id: number) {
    const book = await this.prisma.book.findFirst({
      where: { id, isActive: true },
      include: { genre: true },
    });
    if (!book) throw new NotFoundException(`Book ${id} not found`);
    return book;
  }

  async update(id: number, dto: UpdateBookDto) {
    const existingBook = await this.findOne(id);

    if (dto.genreId !== undefined) {
      await this.ensureGenreExists(dto.genreId);
    }

    const { totalCopies, ...rest } = dto;
    const data: Prisma.BookUpdateInput = { ...rest };

    if (totalCopies !== undefined) {
      const borrowed = existingBook.totalCopies - existingBook.availableCopies;
      if (totalCopies < borrowed) {
        throw new BadRequestException(
          `Cannot reduce totalCopies to ${totalCopies}: ${borrowed} copies are currently borrowed`,
        );
      }
      data.totalCopies = totalCopies;
      data.availableCopies = totalCopies - borrowed;
    }

    if (dto.coverUrl === undefined && dto.isbn && dto.isbn !== existingBook.isbn) {
      data.coverUrl = await this.resolveCoverUrl(
        dto.isbn,
        dto.title ?? existingBook.title,
        dto.author ?? existingBook.author,
      );
    }

    try {
      return await this.prisma.book.update({
        where: { id },
        data,
        include: { genre: true },
      });
    } catch (error) {
      handlePrismaError(error, 'Book');
    }
  }

  async remove(id: number) {
    await this.findOne(id);

    const openLoans = await this.prisma.borrowRequest.count({
      where: {
        bookId: id,
        status: {
          in: [BorrowStatus.REQUESTED, BorrowStatus.APPROVED, BorrowStatus.BORROWED, BorrowStatus.OVERDUE],
        },
      },
    });

    if (openLoans > 0) {
      throw new ConflictException('Book has open borrow requests or active loans');
    }

    return this.prisma.book.update({
      where: { id },
      data: { isActive: false },
    });
  }
}