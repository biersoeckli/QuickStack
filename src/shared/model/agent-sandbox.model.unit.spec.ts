import { agentSandboxZodModel, fileEntryZodModel } from '@/shared/model/agent-sandbox.model';

describe('sandbox timestamps', () => {
    it.each(['2020-01-01T06:15Z', '2020-01-01T06:15:00Z', '2020-01-01T06:15:00.123Z'])(
        'accepts the previously supported timestamp %s',
        (timestamp) => {
            expect(agentSandboxZodModel.shape.createdAt.safeParse(timestamp).success).toBe(true);
            expect(fileEntryZodModel.shape.modifiedAt.safeParse(timestamp).success).toBe(true);
        },
    );

    it('rejects invalid timestamps', () => {
        expect(agentSandboxZodModel.shape.createdAt.safeParse('2020-01-01T06:15').success).toBe(false);
        expect(fileEntryZodModel.shape.modifiedAt.safeParse('invalid').success).toBe(false);
    });
});
