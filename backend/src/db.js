const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.PGHOST || "localhost",
  port: Number(process.env.PGPORT || 5432),
  user: process.env.PGUSER || "postgres",
  password: process.env.PGPASSWORD || "postgres",
  database: process.env.PGDATABASE || "eth_price_ohle",
});

const initDb = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS candles (
      id BIGSERIAL PRIMARY KEY,
      t BIGINT NOT NULL,
      o NUMERIC NOT NULL,
      c NUMERIC NOT NULL,
      h NUMERIC NOT NULL,
      l NUMERIC NOT NULL,
      a NUMERIC NOT NULL,
      v NUMERIC NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
};

module.exports = {
  pool,
  initDb,
};
