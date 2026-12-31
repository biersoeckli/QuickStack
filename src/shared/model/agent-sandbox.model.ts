import { z } from "zod";
import { deploymentStatusEnumZod } from "./deployment-info.model";

const sandboxTimestampZodModel = z.union([
    z.iso.datetime(),
    z.iso.datetime({ precision: -1 }),
]);

export const agentSandboxZodModel = z.object({
    agentId: z.string(),
    sandboxName: z.string(),
    podName: z.string(),
    namespace: z.string(),
    status: deploymentStatusEnumZod,
    customTag: z.string().nullable(),
    createdAt: sandboxTimestampZodModel.nullable(),
});

export const commandResultZodModel = z.object({
    stdout: z.string(),
    stderr: z.string(),
    exitCode: z.number().int(),
});

export const fileEntryZodModel = z.object({
    name: z.string(),
    path: z.string(),
    type: z.union([z.literal('file'), z.literal('directory'), z.literal('other')]),
    size: z.number().int().nonnegative().optional(),
    modifiedAt: sandboxTimestampZodModel.optional(),
});

export const fileExistsResultZodModel = z.object({
    exists: z.boolean(),
});

const envNameZodModel = z.string().regex(/^[A-Za-z_][A-Za-z0-9_]*$/);

export const agentSandboxCustomTagZodModel = z.string().trim().min(1).max(63);

export const createSandboxRequestZodModel = z.object({
    env: z.record(envNameZodModel, z.string()).optional(),
    idleTimeoutMinutes: z.number().int().positive().max(1440).optional(),
    customTag: agentSandboxCustomTagZodModel.optional(),
}).optional().default({});

export const resumeSandboxByTagRequestZodModel = z.object({
    customTag: agentSandboxCustomTagZodModel,
});

export const commandRequestZodModel = z.object({
    command: z.string().min(1),
    cwd: z.string().min(1).optional(),
    timeoutSec: z.number().int().positive().max(3600).default(120).optional(),
    env: z.record(envNameZodModel, z.string()).optional(),
});

export const agentSandboxAccessUrlZodModel = z.object({
    url: z.string().meta({ secret: true }),
    expiresAt: z.number().int().positive(),
});

export const agentSandboxApiTokenZodModel = z.object({
    token: z.string().min(1).meta({ secret: true }),
    expiresAt: z.number().int().positive(),
});

export type AgentSandboxModel = z.infer<typeof agentSandboxZodModel>;
export type CommandResultModel = z.infer<typeof commandResultZodModel>;
export type FileEntryModel = z.infer<typeof fileEntryZodModel>;
export type FileExistsResultModel = z.infer<typeof fileExistsResultZodModel>;
export type AgentSandboxApiTokenModel = z.infer<typeof agentSandboxApiTokenZodModel>;
export type CreateSandboxRequestModel = z.infer<typeof createSandboxRequestZodModel>;
export type ResumeSandboxByTagRequestModel = z.infer<typeof resumeSandboxByTagRequestZodModel>;
export type CommandRequestModel = z.infer<typeof commandRequestZodModel>;
