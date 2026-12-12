import {
  isUniqueViolation,
  type PrismaService,
} from '../../../shared/infra/prisma/prisma.service.js';
import { EmailTakenError } from '../domain/errors.js';
import type { UserRepository } from '../domain/ports.js';
import type { Credentials, NewUser, User } from '../domain/user.js';

const userColumns = { id: true, name: true, email: true, createdAt: true } as const;

export class PrismaUsers implements UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(user: NewUser): Promise<User> {
    try {
      return await this.prisma.user.create({ data: user, select: userColumns });
    } catch (error) {
      if (isUniqueViolation(error)) throw new EmailTakenError();
      throw error;
    }
  }

  async findCredentials(email: string): Promise<Credentials | null> {
    const row = await this.prisma.user.findUnique({
      where: { email },
      select: { ...userColumns, passwordHash: true },
    });
    if (!row) return null;
    const { passwordHash, ...user } = row;

    return { user, passwordHash };
  }

  findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id }, select: userColumns });
  }
}
