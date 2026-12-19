import { z } from "zod";
import { S3TargetModel, VolumeBackupModel } from "./generated-zod";
import type { VolumeBackup } from '@prisma/client';
import type { S3TargetSelection } from './s3-target-selection.model';

export const volumeBackupExtendedZodModel = z.lazy(() => VolumeBackupModel.extend({
  target: S3TargetModel
}))

export type VolumeBackupExtendedModel = z.infer<typeof volumeBackupExtendedZodModel>;

export type VolumeBackupUiModel = VolumeBackup & { target: S3TargetSelection };
