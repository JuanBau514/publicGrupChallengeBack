import { AssetService, ConflictError, NotFoundError } from '../src/services/asset.service';
import { AssetRepository } from '../src/repositories/asset.repository';
import { AuditLogService } from '../src/services/audit-log.service';
import { Asset } from '../src/models/asset.model';

const mockAsset: Asset = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  name: 'prod-api-gateway',
  type: 'API',
  environment: 'Prod',
  status: 'Active',
  created_at: new Date(),
  updated_at: new Date(),
};

const mockRepository = {
  findAll: jest.fn(),
  findById: jest.fn(),
  findByName: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
} as unknown as AssetRepository;

const mockAuditLog = {
  log: jest.fn().mockResolvedValue({}),
  getAll: jest.fn(),
  buildCreateChanges: jest.fn().mockReturnValue({ name: 'prod-api-gateway', type: 'API', environment: 'Prod', status: 'Active' }),
  buildUpdateChanges: jest.fn().mockReturnValue({ before: { status: 'Active' }, after: { status: 'Inactive' } }),
} as unknown as AuditLogService;

const service = new AssetService(mockRepository, mockAuditLog);

beforeEach(() => jest.clearAllMocks());

describe('AssetService.getAll', () => {
  it('returns list of assets', async () => {
    (mockRepository.findAll as jest.Mock).mockResolvedValue([mockAsset]);
    const result = await service.getAll();
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('prod-api-gateway');
  });

  it('applies filters', async () => {
    (mockRepository.findAll as jest.Mock).mockResolvedValue([]);
    await service.getAll({ type: 'API', environment: 'Prod' });
    expect(mockRepository.findAll).toHaveBeenCalledWith({ type: 'API', environment: 'Prod' });
  });
});

describe('AssetService.getById', () => {
  it('returns the asset when found', async () => {
    (mockRepository.findById as jest.Mock).mockResolvedValue(mockAsset);
    const result = await service.getById(mockAsset.id);
    expect(result.id).toBe(mockAsset.id);
  });

  it('throws NotFoundError when asset does not exist', async () => {
    (mockRepository.findById as jest.Mock).mockResolvedValue(null);
    await expect(service.getById('non-existent')).rejects.toThrow(NotFoundError);
  });
});

describe('AssetService.create', () => {
  it('creates asset and logs CREATE action when name is unique', async () => {
    (mockRepository.findByName as jest.Mock).mockResolvedValue(null);
    (mockRepository.create as jest.Mock).mockResolvedValue(mockAsset);

    const result = await service.create({
      name: 'prod-api-gateway',
      type: 'API',
      environment: 'Prod',
      status: 'Active',
    });

    expect(result.name).toBe('prod-api-gateway');
    expect(mockRepository.create).toHaveBeenCalledTimes(1);
    expect(mockAuditLog.log).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'CREATE', assetId: mockAsset.id })
    );
  });

  it('throws ConflictError when name already exists', async () => {
    (mockRepository.findByName as jest.Mock).mockResolvedValue(mockAsset);

    await expect(
      service.create({ name: 'prod-api-gateway', type: 'API', environment: 'Prod', status: 'Active' })
    ).rejects.toThrow(ConflictError);

    expect(mockRepository.create).not.toHaveBeenCalled();
    expect(mockAuditLog.log).not.toHaveBeenCalled();
  });
});

describe('AssetService.update', () => {
  it('updates asset and logs UPDATE action when fields change', async () => {
    const updated = { ...mockAsset, status: 'Inactive' as const };
    (mockRepository.findById as jest.Mock).mockResolvedValue(mockAsset);
    (mockRepository.findByName as jest.Mock).mockResolvedValue(null);
    (mockRepository.update as jest.Mock).mockResolvedValue(updated);
    (mockAuditLog.buildUpdateChanges as jest.Mock).mockReturnValue({
      before: { status: 'Active' },
      after: { status: 'Inactive' },
    });

    const result = await service.update(mockAsset.id, { status: 'Inactive' });
    expect(result.status).toBe('Inactive');
    expect(mockAuditLog.log).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'UPDATE', assetId: mockAsset.id })
    );
  });

  it('skips audit log when no fields actually changed', async () => {
    const updated = { ...mockAsset };
    (mockRepository.findById as jest.Mock).mockResolvedValue(mockAsset);
    (mockRepository.findByName as jest.Mock).mockResolvedValue(null);
    (mockRepository.update as jest.Mock).mockResolvedValue(updated);
    (mockAuditLog.buildUpdateChanges as jest.Mock).mockReturnValue({ before: {}, after: {} });

    await service.update(mockAsset.id, { status: 'Active' });
    expect(mockAuditLog.log).not.toHaveBeenCalled();
  });

  it('throws NotFoundError when updating non-existent asset', async () => {
    (mockRepository.findById as jest.Mock).mockResolvedValue(null);
    await expect(service.update('bad-id', { status: 'Inactive' })).rejects.toThrow(NotFoundError);
  });

  it('throws ConflictError when new name belongs to another asset', async () => {
    const otherAsset = { ...mockAsset, id: 'other-id', name: 'existing-name' };
    (mockRepository.findById as jest.Mock).mockResolvedValue(mockAsset);
    (mockRepository.findByName as jest.Mock).mockResolvedValue(otherAsset);

    await expect(service.update(mockAsset.id, { name: 'existing-name' })).rejects.toThrow(ConflictError);
  });
});
