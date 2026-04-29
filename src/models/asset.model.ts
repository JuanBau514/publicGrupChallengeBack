export type AssetType = 'Server' | 'API' | 'Database';
export type AssetEnvironment = 'Dev' | 'Staging' | 'Prod';
export type AssetStatus = 'Active' | 'Inactive' | 'Maintenance';

export interface Asset {
  id: string;
  name: string;
  type: AssetType;
  environment: AssetEnvironment;
  status: AssetStatus;
  created_at: Date;
  updated_at: Date;
}

export interface CreateAssetDTO {
  name: string;
  type: AssetType;
  environment: AssetEnvironment;
  status: AssetStatus;
}

export interface UpdateAssetDTO {
  name?: string;
  type?: AssetType;
  environment?: AssetEnvironment;
  status?: AssetStatus;
}

export interface AssetFilters {
  type?: AssetType;
  environment?: AssetEnvironment;
}
