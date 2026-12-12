import { BadRequestException, type PipeTransform } from '@nestjs/common';
import type { z } from 'zod';

/**
 * Parses a request body with a schema from @carlo/contracts: `@Body(new ZodBody(Schema))`.
 * The schemas only fix the shape; a body of the wrong shape is a 400, business rules are the
 * use cases' job (422).
 */
export class ZodBody<T extends z.ZodType> implements PipeTransform<unknown, z.output<T>> {
  constructor(private readonly schema: T) {}

  transform(value: unknown): z.output<T> {
    const parsed = this.schema.safeParse(value ?? {});
    if (!parsed.success) throw new BadRequestException();

    return parsed.data;
  }
}
