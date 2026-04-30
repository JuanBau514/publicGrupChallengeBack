import { Request, Response, NextFunction } from 'express';
import { AuditLogService } from '../services/audit-log.service';

export class AuditLogController {
  constructor(private readonly service: AuditLogService) {}

  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const assetId = typeof req.query.assetId === 'string' ? req.query.assetId : undefined;
      const logs = await this.service.getAll(assetId);
      res.json({ data: logs });
    } catch (err) {
      next(err);
    }
  };
}
