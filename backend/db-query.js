const { Client } = require('pg');
require('dotenv').config();

async function query() {
  const sql = process.argv[2];

  if (!sql) {
    console.log('Usage: node db-query.js "SELECT * FROM users"');
    console.log('\nExample queries:');
    console.log('  node db-query.js "SELECT first_name, mbti_type FROM users"');
    console.log('  node db-query.js "SELECT * FROM messages ORDER BY created_at DESC LIMIT 10"');
    console.log('  node db-query.js "SELECT * FROM matches"');
    console.log('  node db-query.js "\\dt"  # List tables');
    process.exit(0);
  }

  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  try {
    // Handle \dt command for listing tables
    if (sql === '\\dt') {
      const res = await client.query(`
        SELECT table_name FROM information_schema.tables
        WHERE table_schema = 'public' ORDER BY table_name
      `);
      console.log('\nTables:');
      res.rows.forEach(r => console.log('  ' + r.table_name));
    } else {
      const res = await client.query(sql);
      if (res.rows.length === 0) {
        console.log('(No results)');
      } else {
        console.table(res.rows);
      }
    }
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.end();
  }
}

query();
