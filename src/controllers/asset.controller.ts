import { Request, Response, NextFunction } from 'express';
import { AssetService } from '../services/asset.service';
import { createAssetSchema, updateAssetSchema, assetFiltersSchema } from '../schemas/asset.schema';

export class AssetController {
  constructor(private readonly service: AssetService) {}

  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const filters = assetFiltersSchema.parse(req.query);
      const assets = await this.service.getAll(filters);
      res.json({ data: assets });
    } catch (err) {
      next(err);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const asset = await this.service.getById(req.params.id);
      res.json({ data: asset });
    } catch (err) {
      next(err);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto = createAssetSchema.parse(req.body);
      const asset = await this.service.create(dto);
      res.status(201).json({ data: asset });
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto = updateAssetSchema.parse(req.body);
      const asset = await this.service.update(req.params.id, dto);
      res.json({ data: asset });
    } catch (err) {
      next(err);
    }
  };
}
