import { Test } from '@nestjs/testing';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { jest } from '@jest/globals';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { PrismaService } from '../prisma/prisma.service';

// loose async function type so mockResolvedValue accepts any value
type AsyncFn = (...args: any[]) => Promise<any>;

describe('BookingsService.create', () => {
  let service: BookingsService;

  // fake transaction client, passed to the callback by the fake $transaction
  const tx = {
    $queryRaw: jest.fn<AsyncFn>(),
    booking: {
      findFirst: jest.fn<AsyncFn>(),
      create: jest.fn<AsyncFn>(),
    },
  };
  const prisma = { $transaction: jest.fn<AsyncFn>() };

  const dto = {
    spaceId: 1,
    date: '2999-01-01',
    startTime: '10:00',
    endTime: '11:00',
  } as CreateBookingDto;

  beforeEach(async () => {
    jest.resetAllMocks();
    prisma.$transaction.mockImplementation(async (cb) => cb(tx));
    tx.$queryRaw.mockResolvedValue([{ id: 1 }]);
    tx.booking.findFirst.mockResolvedValue(null);
    tx.booking.create.mockImplementation(async ({ data }) => ({ id: 10, ...data }));

    const moduleRef = await Test.createTestingModule({
      providers: [
        BookingsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();
    service = moduleRef.get(BookingsService);
  });

  it('rejects an end time that is not after the start time', async () => {
    await expect(
      service.create(1, { ...dto, startTime: '11:00', endTime: '10:00' }),
    ).rejects.toThrow(BadRequestException);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('rejects a date in the past', async () => {
    await expect(
      service.create(1, { ...dto, date: '2000-01-01' }),
    ).rejects.toThrow(BadRequestException);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('throws NotFound when the space does not exist', async () => {
    tx.$queryRaw.mockResolvedValue([]);
    await expect(service.create(1, dto)).rejects.toThrow(NotFoundException);
    expect(tx.booking.create).not.toHaveBeenCalled();
  });

  it('throws Conflict and saves nothing when the slot overlaps', async () => {
    tx.booking.findFirst.mockResolvedValue({ id: 5 });
    await expect(service.create(1, dto)).rejects.toThrow(ConflictException);
    expect(tx.booking.create).not.toHaveBeenCalled();
  });

  it('checks overlap with strict comparisons so back-to-back slots are allowed', async () => {
    await service.create(1, dto);
    expect(tx.booking.findFirst).toHaveBeenCalledWith({
      where: {
        spaceId: 1,
        date: '2999-01-01',
        status: 'CONFIRMED',
        startTime: { lt: '11:00' },
        endTime: { gt: '10:00' },
      },
    });
  });

  it('creates the booking for the user when the slot is free', async () => {
    const result = await service.create(7, dto);
    expect(tx.booking.create).toHaveBeenCalledWith({
      data: { userId: 7, ...dto },
    });
    expect(result).toMatchObject({ id: 10, userId: 7, spaceId: 1 });
  });
});