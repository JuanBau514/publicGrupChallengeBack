import { Pool } from 'pg';
import { Asset, CreateAssetDTO, UpdateAssetDTO, AssetFilters } from '../models/asset.model';

export class AssetRepository {
  constructor(private readonly db: Pool) {}

  async findAll(filters: AssetFilters = {}): Promise<Asset[]> {
    const conditions: string[] = [];
    const values: string[] = [];
    let idx = 1;

    if (filters.type) {
      conditions.push(`type = $${idx++}`);
      values.push(filters.type);
    }
    if (filters.environment) {
      conditions.push(`environment = $${idx++}`);
      values.push(filters.environment);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await this.db.query<Asset>(
      `SELECT * FROM assets ${where} ORDER BY created_at DESC`,
      values
    );
    return result.rows;
  }

  async findById(id: string): Promise<Asset | null> {
    const result = await this.db.query<Asset>(
      'SELECT * FROM assets WHERE id = $1',
      [id]
    );
    return result.rows[0] ?? null;
  }

  async findByName(name: string): Promise<Asset | null> {
    const result = await this.db.query<Asset>(
      'SELECT * FROM assets WHERE LOWER(name) = LOWER($1)',
      [name]
    );
    return result.rows[0] ?? null;
  }

  async create(data: CreateAssetDTO): Promise<Asset> {
    const result = await this.db.query<Asset>(
      `INSERT INTO assets (name, type, environment, status)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [data.name, data.type, data.environment, data.status]
    );
    return result.rows[0];
  }

  async update(id: string, data: UpdateAssetDTO): Promise<Asset | null> {
    const fields = Object.entries(data)
      .filter(([, v]) => v !== undefined)
      .map(([key], idx) => `${key} = $${idx + 2}`);

    if (fields.length === 0) return null;

    const values = [id, ...Object.values(data).filter((v) => v !== undefined)];

    const result = await this.db.query<Asset>(
      `UPDATE assets SET ${fields.join(', ')} WHERE id = $1 RETURNING *`,
      values
    );
    return result.rows[0] ?? null;
  }
}
