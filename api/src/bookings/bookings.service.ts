import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus, Prisma, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

const include = {
  space: true,
  user: { select: { id: true, name: true, email: true } },
} satisfies Prisma.BookingInclude;

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    const start = new Date(dto.startTime);
    const end = new Date(dto.endTime);

    if (end <= start) throw new BadRequestException('End time must be after start time');
    if (start <= new Date()) throw new BadRequestException('Bookings must start in the future');

    const space = await this.prisma.space.findUnique({ where: { id: dto.spaceId } });
    if (!space) throw new NotFoundException(`Space ${dto.spaceId} not found`);

    // Overlap: an existing booking starts before we end AND ends after we start.
    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        status: BookingStatus.CONFIRMED,
        startTime: { lt: end },
        endTime: { gt: start },
      },
    });
    if (conflict) {
      throw new ConflictException('That space is already booked for part of the requested time');
    }

    return this.prisma.booking.create({
      data: { spaceId: dto.spaceId, userId, startTime: start, endTime: end },
      include,
    });
  }

  findAll(spaceId?: number) {
    return this.prisma.booking.findMany({
      where: spaceId ? { spaceId } : undefined,
      include,
      orderBy: { startTime: 'asc' },
    });
  }

  // Owner or librarian
  async cancel(id: number, user: { id: number; role: Role }) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException(`Booking ${id} not found`);
    if (user.role !== Role.LIBRARIAN && booking.userId !== user.id) {
      throw new ForbiddenException('You can only cancel your own bookings');
    }
    if (booking.status === BookingStatus.CANCELLED) {
      throw new BadRequestException('Booking is already cancelled');
    }
    return this.prisma.booking.update({
      where: { id },
      data: { status: BookingStatus.CANCELLED },
      include,
    });
  }
}