import { Router } from 'express';
import { AuditLogController } from '../controllers/audit-log.controller';
import { AuditLogService } from '../services/audit-log.service';
import { AuditLogRepository } from '../repositories/audit-log.repository';
import { pool } from '../config/database';

const router = Router();
const repository = new AuditLogRepository(pool);
const service = new AuditLogService(repository);
const controller = new AuditLogController(service);

router.get('/', controller.getAll);

export default router;
