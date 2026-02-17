const { Client } = require('pg');
require('dotenv').config();

async function debugAlice() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  console.log('=== Debugging Alice\'s Discover ===\n');

  try {
    // Get Alice's data
    const alice = await client.query(`
      SELECT id, email, first_name, mbti_type, location_lat, location_lng,
             location_city, age_min, age_max, max_distance_km
      FROM users WHERE email = 'alice@test.com'
    `);

    if (alice.rows.length === 0) {
      console.log('Alice not found!');
      return;
    }

    const aliceData = alice.rows[0];
    console.log('Alice\'s Profile:');
    console.log(`  ID: ${aliceData.id}`);
    console.log(`  MBTI: ${aliceData.mbti_type}`);
    console.log(`  Location: ${aliceData.location_city} (${aliceData.location_lat}, ${aliceData.location_lng})`);
    console.log(`  Age Range: ${aliceData.age_min}-${aliceData.age_max}`);
    console.log(`  Max Distance: ${aliceData.max_distance_km}km`);

    // Get Alice's MBTI preferences
    const prefs = await client.query(`
      SELECT preferred_mbti_type FROM mbti_preferences WHERE user_id = $1
    `, [aliceData.id]);

    console.log(`\nAlice's MBTI Preferences: ${prefs.rows.map(p => p.preferred_mbti_type).join(', ') || 'NONE SET!'}`);

    // Get users Alice has already swiped on
    const swiped = await client.query(`
      SELECT swiped_id FROM swipes WHERE swiper_id = $1
    `, [aliceData.id]);

    console.log(`\nAlice has swiped on ${swiped.rows.length} users`);

    // Get all potential users (matching MBTI type)
    const potentialUsers = await client.query(`
      SELECT u.id, u.first_name, u.mbti_type, u.location_city, u.is_active,
             u.location_lat, u.location_lng
      FROM users u
      WHERE u.id != $1
        AND u.is_active = true
        AND u.mbti_type IS NOT NULL
    `, [aliceData.id]);

    console.log(`\nAll active users (excluding Alice): ${potentialUsers.rows.length}`);
    potentialUsers.rows.forEach(u => {
      console.log(`  - ${u.first_name} (${u.mbti_type}) - ${u.location_city} - active: ${u.is_active}`);
    });

    // Check which users match Alice's preferences
    if (prefs.rows.length > 0) {
      const prefTypes = prefs.rows.map(p => p.preferred_mbti_type);
      const matchingUsers = potentialUsers.rows.filter(u => prefTypes.includes(u.mbti_type));
      console.log(`\nUsers matching Alice's preferences (${prefTypes.join(', ')}): ${matchingUsers.length}`);
      matchingUsers.forEach(u => {
        const alreadySwiped = swiped.rows.some(s => s.swiped_id === u.id);
        console.log(`  - ${u.first_name} (${u.mbti_type}) ${alreadySwiped ? '[ALREADY SWIPED]' : '[AVAILABLE]'}`);
      });
    }

    // Check what the actual discover query returns
    console.log('\n=== Running actual discover query ===');

    const discoverQuery = `
      SELECT * FROM (
        SELECT
          u.id,
          u.first_name,
          u.mbti_type,
          u.location_city,
          (6371 * acos(
            LEAST(1.0, cos(radians($1)) * cos(radians(u.location_lat)) *
            cos(radians(u.location_lng) - radians($2)) +
            sin(radians($1)) * sin(radians(u.location_lat)))
          )) AS distance_km
        FROM users u
        WHERE u.id != $3
          AND u.is_active = true
          AND u.mbti_type = ANY($4::varchar[])
          AND u.id NOT IN (SELECT unnest($5::uuid[]))
          AND u.location_lat IS NOT NULL
          AND u.location_lng IS NOT NULL
          AND u.mbti_type IS NOT NULL
      ) AS filtered_users
      WHERE distance_km <= $6
      ORDER BY distance_km ASC
      LIMIT 20
    `;

    const prefTypes = prefs.rows.map(p => p.preferred_mbti_type);
    const swipedIds = swiped.rows.map(s => s.swiped_id);

    if (prefTypes.length === 0) {
      console.log('ERROR: Alice has no MBTI preferences set!');
    } else if (!aliceData.location_lat || !aliceData.location_lng) {
      console.log('ERROR: Alice has no location set!');
    } else {
      const discover = await client.query(discoverQuery, [
        aliceData.location_lat,
        aliceData.location_lng,
        aliceData.id,
        prefTypes,
        swipedIds.length > 0 ? swipedIds : [aliceData.id],
        aliceData.max_distance_km
      ]);

      console.log(`\nDiscover query returned ${discover.rows.length} users:`);
      discover.rows.forEach(u => {
        console.log(`  - ${u.first_name} (${u.mbti_type}) - ${u.location_city} - ${Math.round(u.distance_km)}km away`);
      });
    }

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.end();
  }
}

debugAlice();
