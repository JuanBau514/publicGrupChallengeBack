import request from 'supertest';
import app from '../src/app';
import { pool } from '../src/config/database';

jest.mock('../src/config/database', () => ({
  pool: {
    query: jest.fn(),
    on: jest.fn(),
    connect: jest.fn(),
  },
}));

const mockPool = pool as jest.Mocked<typeof pool>;

const mockLog = {
  id: 'log-uuid-001',
  asset_id: 'asset-uuid-001',
  action: 'CREATE',
  changes: { name: 'prod-api', type: 'API', environment: 'Prod', status: 'Active' },
  created_at: new Date().toISOString(),
};

beforeEach(() => jest.clearAllMocks());

describe('GET /api/audit-logs', () => {
  it('returns all audit logs', async () => {
    (mockPool.query as jest.Mock).mockResolvedValue({ rows: [mockLog] });
    const res = await request(app).get('/api/audit-logs');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].action).toBe('CREATE');
  });

  it('filters by assetId when query param provided', async () => {
    (mockPool.query as jest.Mock).mockResolvedValue({ rows: [mockLog] });
    const res = await request(app).get('/api/audit-logs?assetId=asset-uuid-001');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
  });

  it('returns empty array when no logs exist', async () => {
    (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });
    const res = await request(app).get('/api/audit-logs');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(0);
  });
});
