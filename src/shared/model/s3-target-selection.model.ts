import type { S3Target } from '@prisma/client';

export type S3TargetSelection = Pick<S3Target, 'id' | 'name'>;
