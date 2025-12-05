const { Pool } = require('pg');
require('dotenv').config();

const db = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

db.on('error', (err) => {
 // console.error('🔴 Pool error:', err.message);
});

db.connect()
  .then(() => console.log("✅ Conectado correctamente a la BD"))
  .catch(err => console.error("❌ Error al conectar a la BD:", err.message));

module.exports = db;
