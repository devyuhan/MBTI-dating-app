const { Client } = require('pg');
require('dotenv').config();

async function createTestMatches() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  console.log('Creating test matches for existing users...\n');

  try {
    // Get user IDs by email
    const usersResult = await client.query(`
      SELECT id, email, first_name FROM users
      WHERE email IN ('alice@test.com', 'bob@test.com', 'carol@test.com', 'david@test.com', 'emma@test.com', 'frank@test.com')
    `);

    const users = {};
    usersResult.rows.forEach(row => {
      users[row.email] = { id: row.id, name: row.first_name };
    });

    console.log('Found users:');
    Object.entries(users).forEach(([email, user]) => {
      console.log(`  - ${user.name} (ID: ${user.id})`);
    });

    if (!users['alice@test.com'] || !users['bob@test.com']) {
      console.log('\nAlice or Bob not found. Please run create-test-users.js first.');
      return;
    }

    const alice = users['alice@test.com'].id;
    const bob = users['bob@test.com'].id;
    const carol = users['carol@test.com']?.id;
    const david = users['david@test.com']?.id;
    const emma = users['emma@test.com']?.id;
    const frank = users['frank@test.com']?.id;

    console.log('\nCreating swipes and matches...\n');

    // Alice likes Bob
    await client.query(
      'INSERT INTO swipes (swiper_id, swiped_id, direction) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
      [alice, bob, 'like']
    );
    console.log('Alice likes Bob');

    // Bob likes Alice -> Match!
    await client.query(
      'INSERT INTO swipes (swiper_id, swiped_id, direction) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
      [bob, alice, 'like']
    );
    console.log('Bob likes Alice');

    // Create match (user1_id should be smaller UUID string)
    const user1 = alice < bob ? alice : bob;
    const user2 = alice < bob ? bob : alice;
    await client.query(
      'INSERT INTO matches (user1_id, user2_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [user1, user2]
    );
    console.log('Match created: Alice & Bob\n');

    // Add some sample messages between Alice and Bob
    const matchResult = await client.query(
      'SELECT id FROM matches WHERE (user1_id = $1 AND user2_id = $2) OR (user1_id = $2 AND user2_id = $1)',
      [alice, bob]
    );

    if (matchResult.rows.length > 0) {
      const matchId = matchResult.rows[0].id;

      // Add sample messages
      await client.query(
        `INSERT INTO messages (match_id, sender_id, content, created_at) VALUES
         ($1, $2, 'Hey! I noticed we matched. Love your bio!', NOW() - INTERVAL '2 hours'),
         ($1, $3, 'Hi! Thanks! I see you are an ENFP, I have always gotten along well with ENFPs!', NOW() - INTERVAL '1 hour 45 minutes'),
         ($1, $2, 'That is so cool! INTJs are fascinating. What do you do for fun?', NOW() - INTERVAL '1 hour 30 minutes'),
         ($1, $3, 'I love hiking and photography. There are some great trails around SF!', NOW() - INTERVAL '1 hour'),
         ($1, $2, 'Oh nice! I play guitar and love spontaneous road trips. Maybe we could combine hiking and music sometime?', NOW() - INTERVAL '30 minutes')
         ON CONFLICT DO NOTHING`,
        [matchId, bob, alice]
      );
      console.log('Added sample messages between Alice and Bob');
    }

    // If Carol and David exist, create their match too
    if (carol && david) {
      await client.query(
        'INSERT INTO swipes (swiper_id, swiped_id, direction) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
        [carol, david, 'like']
      );
      await client.query(
        'INSERT INTO swipes (swiper_id, swiped_id, direction) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
        [david, carol, 'like']
      );
      const u1 = carol < david ? carol : david;
      const u2 = carol < david ? david : carol;
      await client.query(
        'INSERT INTO matches (user1_id, user2_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [u1, u2]
      );
      console.log('Match created: Carol & David');
    }

    // Show Alice's matches
    const aliceMatches = await client.query(`
      SELECT u.first_name, u.mbti_type, m.matched_at
      FROM matches m
      JOIN users u ON (u.id = CASE WHEN m.user1_id = $1 THEN m.user2_id ELSE m.user1_id END)
      WHERE m.user1_id = $1 OR m.user2_id = $1
    `, [alice]);

    console.log('\nAlice\'s matches:');
    aliceMatches.rows.forEach(match => {
      console.log(`  - ${match.first_name} (${match.mbti_type})`);
    });

    console.log('\nDone! Alice now has match data.');

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.end();
  }
}

createTestMatches();
