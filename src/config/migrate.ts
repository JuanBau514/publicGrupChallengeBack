import { pool } from './database';

const createAssetsTable = `
  CREATE TABLE IF NOT EXISTS assets (
    id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(255) NOT NULL UNIQUE,
    type        VARCHAR(50)  NOT NULL CHECK (type IN ('Server', 'API', 'Database')),
    environment VARCHAR(50)  NOT NULL CHECK (environment IN ('Dev', 'Staging', 'Prod')),
    status      VARCHAR(50)  NOT NULL CHECK (status IN ('Active', 'Inactive', 'Maintenance')),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
  );
`;

const createAuditLogsTable = `
  CREATE TABLE IF NOT EXISTS audit_logs (
    id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id   UUID        NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
    action     VARCHAR(10) NOT NULL CHECK (action IN ('CREATE', 'UPDATE')),
    changes    JSONB       NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE INDEX IF NOT EXISTS idx_audit_logs_asset_id   ON audit_logs(asset_id);
  CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);
`;

const createUpdatedAtTrigger = `
  CREATE OR REPLACE FUNCTION update_updated_at_column()
  RETURNS TRIGGER AS $$
  BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql;

  DROP TRIGGER IF EXISTS set_updated_at ON assets;

  CREATE TRIGGER set_updated_at
    BEFORE UPDATE ON assets
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
`;

async function migrate() {
  const client = await pool.connect();
  try {
    await client.query(createAssetsTable);
    await client.query(createAuditLogsTable);
    await client.query(createUpdatedAtTrigger);
    console.info('Migration completed successfully.');
  } finally {
    client.release();
    await pool.end();
  }
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
