import { Router } from 'express';
import { AssetController } from '../controllers/asset.controller';
import { AssetService } from '../services/asset.service';
import { AssetRepository } from '../repositories/asset.repository';
import { AuditLogService } from '../services/audit-log.service';
import { AuditLogRepository } from '../repositories/audit-log.repository';
import { pool } from '../config/database';

const router = Router();

const assetRepository = new AssetRepository(pool);
const auditLogRepository = new AuditLogRepository(pool);
const auditLogService = new AuditLogService(auditLogRepository);
const service = new AssetService(assetRepository, auditLogService);
const controller = new AssetController(service);

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', controller.create);
router.patch('/:id', controller.update);

export default router;
