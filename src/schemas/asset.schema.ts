import { z } from 'zod';

const AssetTypeEnum = z.enum(['Server', 'API', 'Database']);
const AssetEnvironmentEnum = z.enum(['Dev', 'Staging', 'Prod']);
const AssetStatusEnum = z.enum(['Active', 'Inactive', 'Maintenance']);

export const createAssetSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .min(1, 'Name cannot be empty')
    .max(255, 'Name must be at most 255 characters')
    .trim(),
  type: AssetTypeEnum,
  environment: AssetEnvironmentEnum,
  status: AssetStatusEnum,
});

export const updateAssetSchema = z
  .object({
    name: z.string().min(1).max(255).trim().optional(),
    type: AssetTypeEnum.optional(),
    environment: AssetEnvironmentEnum.optional(),
    status: AssetStatusEnum.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const assetFiltersSchema = z.object({
  type: AssetTypeEnum.optional(),
  environment: AssetEnvironmentEnum.optional(),
});

export type CreateAssetInput = z.infer<typeof createAssetSchema>;
export type UpdateAssetInput = z.infer<typeof updateAssetSchema>;
export type AssetFiltersInput = z.infer<typeof assetFiltersSchema>;
