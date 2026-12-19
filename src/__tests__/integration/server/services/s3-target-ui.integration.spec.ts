// @vitest-environment node

import mockNextJsCaching from '@/__tests__/nextjs-cache.utils';
mockNextJsCaching();

vi.mock('@/server/adapter/kubernetes-api.adapter', () => ({ default: {} }));
vi.mock('@/server/services/deployment-logs.service', () => ({ default: {}, dlog: vi.fn() }));
vi.mock('@/server/utils/action-wrapper.utils', () => ({ getAuthUserSession: vi.fn() }));
vi.mock('@/server/services/project.service', () => ({ default: { getById: vi.fn() } }));
vi.mock('@/server/services/app.service', () => ({ default: { getAllAppsByProjectId: vi.fn() } }));
vi.mock('@/server/services/agent.service', () => ({ default: { getAllByProjectId: vi.fn() } }));
vi.mock('@/server/services/project-network-graph-layout.service', () => ({ default: { getPositions: vi.fn() } }));
vi.mock('@/server/services/cluster.service', () => ({ default: { getStorageClasses: vi.fn(), getRuntimeClasses: vi.fn() } }));
vi.mock('@/server/services/app-git-ssh-key.service', () => ({ default: { getPublicKey: vi.fn() } }));
vi.mock('@/server/services/addons/agent-sandbox-addon.service', () => ({ default: { isAvailable: vi.fn() } }));
vi.mock('@/app/project/[projectId]/overview/project-overview', () => ({ default: () => null }));
vi.mock('@/app/project/[projectId]/project-breadcrumbs', () => ({ default: () => null }));
vi.mock('@/app/settings/platform/storage/longhorn-ui-toggle', () => ({ default: () => null }));
vi.mock('@/app/settings/platform/storage/qs-registry-settings', () => ({ default: () => null }));
vi.mock('@/app/settings/platform/storage/qs-system-backup-settings', () => ({ default: () => null }));
vi.mock('@/app/settings/server-settings-page', () => ({ ServerSettingsPage: () => null }));

import { createPrismaTestContext } from '@/__tests__/prisma-test.utils';
import dataAccess from '@/server/adapter/db.client';
import s3TargetService from '@/server/services/s3-target.service';
import volumeBackupService from '@/server/services/volume-backup.service';
import projectService from '@/server/services/project.service';
import appService from '@/server/services/app.service';
import agentService from '@/server/services/agent.service';
import { getAuthUserSession } from '@/server/utils/action-wrapper.utils';
import AppsPage from '@/app/project/[projectId]/page';
import StorageSettingsPage from '@/app/settings/platform/storage/page';
import type { UserSession } from '@/shared/model/sim-session.model';
import type { ReactElement } from 'react';

describe('S3 target data for the UI', () => {
  createPrismaTestContext('s3-target-ui');

  it('returns only the ID and name for target selection', async () => {
    const target = await dataAccess.client.s3Target.create({
      data: {
        name: 'backup',
        bucketName: 'private-bucket',
        endpoint: 'https://s3.example.com',
        region: 'eu-west-1',
        accessKeyId: 'access-marker',
        secretKey: 'secret-marker'
      }
    });

    expect(await s3TargetService.getAllForSelection()).toEqual([{ id: target.id, name: 'backup' }]);
  });

  it('returns backup schedules without target credentials', async () => {
    const target = await dataAccess.client.s3Target.create({
      data: {
        name: 'backup',
        bucketName: 'private-bucket',
        endpoint: 'https://s3.example.com',
        region: 'eu-west-1',
        accessKeyId: 'access-marker',
        secretKey: 'secret-marker'
      }
    });
    const project = await dataAccess.client.project.create({ data: { name: 'project' } });
    const app = await dataAccess.client.app.create({ data: { name: 'app', projectId: project.id } });
    const volume = await dataAccess.client.appVolume.create({
      data: { appId: app.id, containerMountPath: '/data', size: 1 }
    });
    const schedule = await dataAccess.client.volumeBackup.create({
      data: { volumeId: volume.id, targetId: target.id, cron: '0 4 * * *', retention: 3 }
    });

    expect(await volumeBackupService.getForApp(app.id)).toEqual([{ ...schedule, target: { id: target.id, name: 'backup' } }]);
  });

  it('passes only selection data to the project client for a reader without backup access', async () => {
    const target = await dataAccess.client.s3Target.create({
      data: {
        name: 'backup',
        bucketName: 'private-bucket',
        endpoint: 'https://s3.example.com',
        region: 'eu-west-1',
        accessKeyId: 'access-marker',
        secretKey: 'secret-marker'
      }
    });
    const project = await dataAccess.client.project.create({ data: { name: 'project' } });
    const app = await dataAccess.client.app.create({ data: { name: 'app', projectId: project.id } });
    const volume = await dataAccess.client.appVolume.create({ data: { appId: app.id, containerMountPath: '/data', size: 1 } });
    const schedule = await dataAccess.client.volumeBackup.create({
      data: { volumeId: volume.id, targetId: target.id, cron: '0 4 * * *', retention: 3 }
    });
    const session: UserSession = {
      email: 'reader@example.com',
      userId: 'reader',
      userGroup: {
        id: 'readers',
        name: 'readers',
        canAccessBackups: false,
        roleProjectPermissions: [
          {
            projectId: project.id,
            project: { projectWorkloads: [{ id: app.id, name: app.name }] },
            createWorkloads: false,
            deleteWorkloads: false,
            writeWorkloads: false,
            readWorkloads: true,
            workloadPermissions: []
          }
        ]
      }
    };
    vi.mocked(getAuthUserSession).mockResolvedValue(session);
    vi.mocked(projectService.getById).mockResolvedValue(project as never);
    vi.mocked(appService.getAllAppsByProjectId).mockResolvedValue([app] as never);
    vi.mocked(agentService.getAllByProjectId).mockResolvedValue([]);

    const page = await AppsPage({ params: Promise.resolve({ projectId: project.id }) });
    const overview = (page.props as { children: ReactElement[] }).children[0];
    const props = overview.props as { s3Targets: unknown; volumeBackupsByApp: Record<string, unknown> };
    expect(props.s3Targets).toEqual([{ id: target.id, name: target.name }]);
    expect(props.volumeBackupsByApp[app.id]).toEqual([{ ...schedule, target: { id: target.id, name: target.name } }]);
  });

  it('passes only selection data to the storage settings clients', async () => {
    const target = await dataAccess.client.s3Target.create({
      data: {
        name: 'backup',
        bucketName: 'private-bucket',
        endpoint: 'https://s3.example.com',
        region: 'eu-west-1',
        accessKeyId: 'access-marker',
        secretKey: 'secret-marker'
      }
    });
    const page = await StorageSettingsPage();
    const wrapper = (page.props as { children: ReactElement }).children;
    const clients = (wrapper.props as { children: ReactElement[] }).children;
    for (const client of clients.slice(0, 2)) {
      expect((client.props as { s3Targets: unknown }).s3Targets).toEqual([{ id: target.id, name: target.name }]);
    }
  });
});
