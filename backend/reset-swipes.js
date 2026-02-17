const { Client } = require('pg');
require('dotenv').config();

async function resetSwipes() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  const alice = await client.query("SELECT id FROM users WHERE email = 'alice@test.com'");
  const bob = await client.query("SELECT id FROM users WHERE email = 'bob@test.com'");

  const aliceId = alice.rows[0].id;
  const bobId = bob.rows[0].id;

  // Delete Alice's swipes except for Bob
  await client.query(`
    DELETE FROM swipes
    WHERE swiper_id = $1
    AND swiped_id != $2
  `, [aliceId, bobId]);

  console.log("Reset Alice's swipes (kept Bob)");
  console.log("Refresh the Discover screen to see profiles again.");

  await client.end();
}

resetSwipes();
