import { BorrowStatus } from '@prisma/client';
import { IsDateString, IsEnum, IsOptional } from 'class-validator';

export class UpdateBorrowRequestDto {
  @IsEnum(BorrowStatus)
  status: BorrowStatus;

  // Optional override when approving (default: 14 days from now)
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  // Optional override when returning (default: now). Handy for testing late fines.
  @IsOptional()
  @IsDateString()
  returnedAt?: string;
}