import { Role } from '@prisma/client';

export interface AuthedRequest {
  user: { id: number; email: string; role: Role };
}