import { Router } from 'express';
import { AssetController } from '../controllers/asset.controller';
import { AssetService } from '../services/asset.service';
import { AssetRepository } from '../repositories/asset.repository';
import { pool } from '../config/database';

const router = Router();
const repository = new AssetRepository(pool);
const service = new AssetService(repository);
const controller = new AssetController(service);

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', controller.create);
router.patch('/:id', controller.update);

export default router;
