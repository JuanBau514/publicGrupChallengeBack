import { AuditLogRepository } from '../repositories/audit-log.repository';
import { AuditLog, AuditAction } from '../models/audit-log.model';
import { Asset } from '../models/asset.model';

export class AuditLogService {
  constructor(private readonly repository: AuditLogRepository) {}

  async log(params: {
    assetId: string;
    action: AuditAction;
    changes: Record<string, unknown>;
  }): Promise<AuditLog> {
    return this.repository.create(params);
  }

  async getAll(assetId?: string): Promise<AuditLog[]> {
    return this.repository.findAll(assetId);
  }

  buildCreateChanges(asset: Asset): Record<string, unknown> {
    return {
      name: asset.name,
      type: asset.type,
      environment: asset.environment,
      status: asset.status,
    };
  }

  buildUpdateChanges(
    before: Asset,
    patch: Partial<Asset>
  ): Record<string, unknown> {
    const diff: { before: Record<string, unknown>; after: Record<string, unknown> } = {
      before: {},
      after: {},
    };

    for (const [key, value] of Object.entries(patch)) {
      if (value !== undefined && before[key as keyof Asset] !== value) {
        diff.before[key] = before[key as keyof Asset];
        diff.after[key] = value;
      }
    }

    return diff;
  }
}
