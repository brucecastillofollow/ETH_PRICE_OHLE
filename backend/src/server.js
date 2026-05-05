require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { pool, initDb } = require("./db");

const app = express();
const port = Number(process.env.PORT || 4000);

app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/records/count", async (_req, res) => {
  try {
    const result = await pool.query("SELECT COUNT(*)::INT AS count FROM candles;");
    res.json({ count: result.rows[0].count });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch records count." });
  }
});

app.post("/api/records/bulk", async (req, res) => {
  const { data } = req.body ?? {};

  if (!Array.isArray(data) || data.length === 0) {
    return res.status(400).json({ error: "`data` must be a non-empty array." });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const values = [];
    const placeholders = data
      .map((item, index) => {
        const offset = index * 7;
        values.push(
          Number(item.t),
          Number(item.o),
          Number(item.c),
          Number(item.h),
          Number(item.l),
          Number(item.a),
          Number(item.v)
        );
        return `($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4}, $${offset + 5}, $${offset + 6}, $${offset + 7})`;
      })
      .join(", ");

    await client.query(
      `INSERT INTO candles (t, o, c, h, l, a, v) VALUES ${placeholders};`,
      values
    );

    await client.query("COMMIT");
    res.status(201).json({ inserted: data.length });
  } catch (error) {
    await client.query("ROLLBACK");
    res.status(500).json({ error: "Failed to insert records." });
  } finally {
    client.release();
  }
});

const start = async () => {
  try {
    await initDb();
    app.listen(port, () => {
      console.log(`Backend running on http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Unable to start backend:", error);
    process.exit(1);
  }
};

start();
