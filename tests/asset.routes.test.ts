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

const mockAsset = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  name: 'test-server',
  type: 'Server',
  environment: 'Dev',
  status: 'Active',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

beforeEach(() => jest.clearAllMocks());

describe('GET /health', () => {
  it('returns 200 ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('GET /api/assets', () => {
  it('returns list of assets', async () => {
    (mockPool.query as jest.Mock).mockResolvedValue({ rows: [mockAsset] });
    const res = await request(app).get('/api/assets');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
  });

  it('returns 400 for invalid filter', async () => {
    const res = await request(app).get('/api/assets?type=InvalidType');
    expect(res.status).toBe(400);
  });
});

describe('POST /api/assets', () => {
  it('creates a new asset', async () => {
    (mockPool.query as jest.Mock)
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [mockAsset] });

    const res = await request(app).post('/api/assets').send({
      name: 'test-server',
      type: 'Server',
      environment: 'Dev',
      status: 'Active',
    });

    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe('test-server');
  });

  it('returns 400 when required fields are missing', async () => {
    const res = await request(app).post('/api/assets').send({ name: 'only-name' });
    expect(res.status).toBe(400);
  });

  it('returns 409 when name is duplicate', async () => {
    (mockPool.query as jest.Mock).mockResolvedValue({ rows: [mockAsset] });

    const res = await request(app).post('/api/assets').send({
      name: 'test-server',
      type: 'Server',
      environment: 'Dev',
      status: 'Active',
    });

    expect(res.status).toBe(409);
  });
});

describe('PATCH /api/assets/:id', () => {
  it('updates an asset', async () => {
    const updated = { ...mockAsset, status: 'Inactive' };
    (mockPool.query as jest.Mock)
      .mockResolvedValueOnce({ rows: [mockAsset] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [updated] });

    const res = await request(app)
      .patch(`/api/assets/${mockAsset.id}`)
      .send({ status: 'Inactive' });

    expect(res.status).toBe(200);
  });

  it('returns 404 for non-existent asset', async () => {
    (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });
    const res = await request(app)
      .patch('/api/assets/non-existent-id')
      .send({ status: 'Inactive' });
    expect(res.status).toBe(404);
  });
});
