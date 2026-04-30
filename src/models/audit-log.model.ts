export type AuditAction = 'CREATE' | 'UPDATE';

export interface AuditLog {
  id: string;
  asset_id: string;
  action: AuditAction;
  changes: Record<string, unknown>;
  created_at: Date;
}

export interface CreateAuditLogDTO {
  assetId: string;
  action: AuditAction;
  changes: Record<string, unknown>;
}
