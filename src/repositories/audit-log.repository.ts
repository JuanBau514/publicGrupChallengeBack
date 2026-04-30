import { Pool } from 'pg';
import { AuditLog, CreateAuditLogDTO } from '../models/audit-log.model';

export class AuditLogRepository {
  constructor(private readonly db: Pool) {}

  async create(dto: CreateAuditLogDTO): Promise<AuditLog> {
    const result = await this.db.query<AuditLog>(
      `INSERT INTO audit_logs (asset_id, action, changes)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [dto.assetId, dto.action, JSON.stringify(dto.changes)]
    );
    return result.rows[0];
  }

  async findAll(assetId?: string): Promise<AuditLog[]> {
    if (assetId) {
      const result = await this.db.query<AuditLog>(
        'SELECT * FROM audit_logs WHERE asset_id = $1 ORDER BY created_at DESC LIMIT 200',
        [assetId]
      );
      return result.rows;
    }
    const result = await this.db.query<AuditLog>(
      'SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 200'
    );
    return result.rows;
  }
}
