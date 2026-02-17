const { Client } = require('pg');
require('dotenv').config();

async function checkSwipes() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  const alice = await client.query("SELECT id FROM users WHERE email = 'alice@test.com'");
  const aliceId = alice.rows[0].id;

  const swipes = await client.query(`
    SELECT u.first_name, s.direction, s.created_at
    FROM swipes s
    JOIN users u ON s.swiped_id = u.id
    WHERE s.swiper_id = $1
    ORDER BY s.created_at DESC
  `, [aliceId]);

  console.log("Alice's swipes:");
  if (swipes.rows.length === 0) {
    console.log('  (none)');
  } else {
    swipes.rows.forEach(s => {
      const icon = s.direction === 'like' ? '❤️ ' : '❌';
      console.log(`  ${icon} ${s.direction.toUpperCase()}: ${s.first_name}`);
    });
  }

  const matches = await client.query(`
    SELECT u.first_name, m.matched_at
    FROM matches m
    JOIN users u ON (u.id = CASE WHEN m.user1_id = $1 THEN m.user2_id ELSE m.user1_id END)
    WHERE m.user1_id = $1 OR m.user2_id = $1
  `, [aliceId]);

  console.log("\nAlice's matches:");
  if (matches.rows.length === 0) {
    console.log('  (none)');
  } else {
    matches.rows.forEach(m => console.log(`  💕 ${m.first_name}`));
  }

  await client.end();
}

checkSwipes();
