import { AssetRepository } from '../repositories/asset.repository';
import { AuditLogService } from './audit-log.service';
import { Asset, AssetFilters } from '../models/asset.model';
import { CreateAssetInput, UpdateAssetInput } from '../schemas/asset.schema';

export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConflictError';
  }
}

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class AssetService {
  constructor(
    private readonly repository: AssetRepository,
    private readonly auditLog: AuditLogService
  ) {}

  async getAll(filters: AssetFilters = {}): Promise<Asset[]> {
    return this.repository.findAll(filters);
  }

  async getById(id: string): Promise<Asset> {
    const asset = await this.repository.findById(id);
    if (!asset) throw new NotFoundError(`Asset with id '${id}' not found`);
    return asset;
  }

  async create(data: CreateAssetInput): Promise<Asset> {
    const existing = await this.repository.findByName(data.name);
    if (existing) {
      throw new ConflictError(`Asset with name '${data.name}' already exists`);
    }

    const asset = await this.repository.create(data);

    await this.auditLog.log({
      assetId: asset.id,
      action: 'CREATE',
      changes: this.auditLog.buildCreateChanges(asset),
    });

    return asset;
  }

  async update(id: string, data: UpdateAssetInput): Promise<Asset> {
    const current = await this.getById(id);

    if (data.name) {
      const existing = await this.repository.findByName(data.name);
      if (existing && existing.id !== id) {
        throw new ConflictError(`Asset with name '${data.name}' already exists`);
      }
    }

    const updated = await this.repository.update(id, data);
    if (!updated) throw new NotFoundError(`Asset with id '${id}' not found`);

    const changes = this.auditLog.buildUpdateChanges(current, data as Partial<Asset>);

    if (Object.keys(changes.before as Record<string, unknown>).length > 0) {
      await this.auditLog.log({ assetId: id, action: 'UPDATE', changes });
    }

    return updated;
  }
}
