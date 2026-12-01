import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
import { calculateFine } from './fine-calculator.js';

export const FINE_RATE_PER_DAY = 10;
const LOAN_DAYS = 14;

// Allowed status changes
const TRANSITIONS: Record<BorrowStatus, BorrowStatus[]> = {
  PENDING: [BorrowStatus.APPROVED, BorrowStatus.REJECTED],
  APPROVED: [BorrowStatus.RETURNED],
  REJECTED: [],
  RETURNED: [],
};

const include = {
  user: { select: { id: true, name: true, email: true } },
  book: { select: { id: true, title: true, author: true } },
} satisfies Prisma.BorrowRequestInclude;

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const bookIds = [...new Set(dto.bookIds)];

    const books = await this.prisma.book.findMany({
      where: { id: { in: bookIds } },
      select: { id: true },
    });
    if (books.length !== bookIds.length) {
      throw new NotFoundException('One or more books do not exist');
    }

    const active = await this.prisma.borrowRequest.findMany({
      where: {
        userId,
        bookId: { in: bookIds },
        status: { in: [BorrowStatus.PENDING, BorrowStatus.APPROVED] },
      },
      include: { book: { select: { title: true } } },
    });
    if (active.length > 0) {
      const titles = active.map((r) => r.book.title).join(', ');
      throw new ConflictException(`You already have an active request for: ${titles}`);
    }

    return this.prisma.$transaction(
      bookIds.map((bookId) =>
        this.prisma.borrowRequest.create({ data: { userId, bookId }, include }),
      ),
    );
  }

  findAll(status?: BorrowStatus) {
    return this.prisma.borrowRequest.findMany({
      where: status ? { status } : undefined,
      include,
      orderBy: { requestedAt: 'desc' },
    });
  }

  async update(id: number, dto: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!request) throw new NotFoundException(`Borrow request ${id} not found`);

    if (!TRANSITIONS[request.status].includes(dto.status)) {
      throw new BadRequestException(`Cannot change a ${request.status} request to ${dto.status}`);
    }

    const data: Prisma.BorrowRequestUpdateInput = { status: dto.status };

    if (dto.status === BorrowStatus.APPROVED) {
      const book = await this.prisma.book.findUniqueOrThrow({ where: { id: request.bookId } });
      const lentOut = await this.prisma.borrowRequest.count({
        where: { bookId: request.bookId, status: BorrowStatus.APPROVED },
      });
      if (lentOut >= book.totalCopies) {
        throw new ConflictException('No copies of this book are available to lend');
      }
      const due = new Date();
      due.setDate(due.getDate() + LOAN_DAYS);
      data.dueDate = dto.dueDate ? new Date(dto.dueDate) : due;
    }

    if (dto.status === BorrowStatus.RETURNED) {
      const returnedAt = dto.returnedAt ? new Date(dto.returnedAt) : new Date();
      data.returnedAt = returnedAt;
      data.fineAmount = calculateFine(request.dueDate ?? returnedAt, returnedAt, FINE_RATE_PER_DAY);
    }

    return this.prisma.borrowRequest.update({ where: { id }, data, include });
  }
}