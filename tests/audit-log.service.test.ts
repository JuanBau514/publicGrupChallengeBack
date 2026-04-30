import { AuditLogService } from '../src/services/audit-log.service';
import { AuditLogRepository } from '../src/repositories/audit-log.repository';
import { AuditLog } from '../src/models/audit-log.model';
import { Asset } from '../src/models/asset.model';

const mockAsset: Asset = {
  id: 'asset-uuid-001',
  name: 'prod-api',
  type: 'API',
  environment: 'Prod',
  status: 'Active',
  created_at: new Date(),
  updated_at: new Date(),
};

const mockLog: AuditLog = {
  id: 'log-uuid-001',
  asset_id: 'asset-uuid-001',
  action: 'CREATE',
  changes: { name: 'prod-api', type: 'API', environment: 'Prod', status: 'Active' },
  created_at: new Date(),
};

const mockRepository = {
  create: jest.fn(),
  findAll: jest.fn(),
} as unknown as AuditLogRepository;

const service = new AuditLogService(mockRepository);

beforeEach(() => jest.clearAllMocks());

describe('AuditLogService.log', () => {
  it('creates an audit log entry via repository', async () => {
    (mockRepository.create as jest.Mock).mockResolvedValue(mockLog);

    const result = await service.log({
      assetId: 'asset-uuid-001',
      action: 'CREATE',
      changes: { name: 'prod-api' },
    });

    expect(result.action).toBe('CREATE');
    expect(mockRepository.create).toHaveBeenCalledWith({
      assetId: 'asset-uuid-001',
      action: 'CREATE',
      changes: { name: 'prod-api' },
    });
  });
});

describe('AuditLogService.getAll', () => {
  it('returns all logs when no assetId provided', async () => {
    (mockRepository.findAll as jest.Mock).mockResolvedValue([mockLog]);
    const result = await service.getAll();
    expect(result).toHaveLength(1);
    expect(mockRepository.findAll).toHaveBeenCalledWith(undefined);
  });

  it('filters by assetId when provided', async () => {
    (mockRepository.findAll as jest.Mock).mockResolvedValue([mockLog]);
    await service.getAll('asset-uuid-001');
    expect(mockRepository.findAll).toHaveBeenCalledWith('asset-uuid-001');
  });
});

describe('AuditLogService.buildCreateChanges', () => {
  it('returns relevant fields from asset', () => {
    const changes = service.buildCreateChanges(mockAsset);
    expect(changes).toEqual({
      name: 'prod-api',
      type: 'API',
      environment: 'Prod',
      status: 'Active',
    });
    expect(changes).not.toHaveProperty('id');
    expect(changes).not.toHaveProperty('created_at');
  });
});

describe('AuditLogService.buildUpdateChanges', () => {
  it('returns only the fields that actually changed', () => {
    const changes = service.buildUpdateChanges(mockAsset, { status: 'Inactive' });
    expect(changes).toEqual({
      before: { status: 'Active' },
      after: { status: 'Inactive' },
    });
  });

  it('returns empty diff when no fields changed', () => {
    const changes = service.buildUpdateChanges(mockAsset, { status: 'Active' });
    expect(changes).toEqual({ before: {}, after: {} });
  });

  it('handles multiple changed fields', () => {
    const changes = service.buildUpdateChanges(mockAsset, {
      status: 'Maintenance',
      environment: 'Staging',
    });
    expect(changes).toEqual({
      before: { status: 'Active', environment: 'Prod' },
      after: { status: 'Maintenance', environment: 'Staging' },
    });
  });
});
