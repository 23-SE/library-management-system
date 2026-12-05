
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(bookId: number, userId: number, dto: CreateReviewDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: bookId },
      select: { id: true },
    });

    if (!book) {
      throw new NotFoundException('Book not found');
    }

    try {
      return await this.prisma.review.create({
        data: {
          bookId,
          userId,
          rating: dto.rating,
          comment: dto.comment,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'You have already reviewed this book',
        );
      }

      throw error;
    }
  }

  async findByBook(bookId: number) {
    const book = await this.prisma.book.findUnique({
      where: { id: bookId },
      select: { id: true },
    });

    if (!book) {
      throw new NotFoundException('Book not found');
    }

    const [reviews, summary] = await Promise.all([
      this.prisma.review.findMany({
        where: { bookId },
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),

      this.prisma.review.aggregate({
        where: { bookId },
        _avg: { rating: true },
        _count: { _all: true },
      }),
    ]);

    return {
      averageRating: summary._avg.rating ?? 0,
      totalReviews: summary._count._all,
      reviews,
    };
  }
}
