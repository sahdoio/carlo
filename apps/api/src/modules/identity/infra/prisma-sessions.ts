import type { PrismaService } from '../../../shared/infra/prisma/prisma.service.js';
import type { SessionRepository } from '../domain/ports.js';
import type { NewSession, Session } from '../domain/session.js';

const sessionColumns = { id: true, userId: true, expiresAt: true } as const;

export class PrismaSessions implements SessionRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(session: NewSession): Promise<Session> {
    return this.prisma.session.create({
      data: { ...session, tokenDigest: Buffer.from(session.tokenDigest) },
      select: sessionColumns,
    });
  }

  findByDigest(tokenDigest: Uint8Array): Promise<Session | null> {
    return this.prisma.session.findUnique({
      where: { tokenDigest: Buffer.from(tokenDigest) },
      select: sessionColumns,
    });
  }

  async deleteByDigest(tokenDigest: Uint8Array): Promise<void> {
    await this.prisma.session.deleteMany({ where: { tokenDigest: Buffer.from(tokenDigest) } });
  }
}
