const { Client } = require('pg');
const bcrypt = require('bcrypt');
require('dotenv').config();

const discoverProfiles = [
  {
    email: 'michael@test.com',
    password: 'password123',
    first_name: 'Michael',
    last_name: 'Turner',
    date_of_birth: '1993-06-20',
    gender: 'male',
    bio: 'Tech entrepreneur with a passion for travel. ENFP who believes every day is a new adventure. Coffee addict and amateur photographer.',
    mbti_type: 'ENFP',
    location: { lat: 37.7849, lng: -122.4094, city: 'San Francisco', country: 'USA' }
  },
  {
    email: 'james@test.com',
    password: 'password123',
    first_name: 'James',
    last_name: 'Wilson',
    date_of_birth: '1994-02-14',
    gender: 'male',
    bio: 'Startup founder and dog dad. ENTP who loves debating ideas over craft beer. Always planning the next big thing.',
    mbti_type: 'ENTP',
    location: { lat: 37.7649, lng: -122.4194, city: 'San Francisco', country: 'USA' }
  },
  {
    email: 'daniel@test.com',
    password: 'password123',
    first_name: 'Daniel',
    last_name: 'Kim',
    date_of_birth: '1995-09-03',
    gender: 'male',
    bio: 'Writer and mindfulness coach. INFJ seeking deep connections. Love poetry, hiking, and meaningful conversations under the stars.',
    mbti_type: 'INFJ',
    location: { lat: 37.7549, lng: -122.4294, city: 'San Francisco', country: 'USA' }
  },
  {
    email: 'william@test.com',
    password: 'password123',
    first_name: 'William',
    last_name: 'Chen',
    date_of_birth: '1992-11-28',
    gender: 'male',
    bio: 'Investment banker turned chef. ENTJ who traded spreadsheets for recipes. Building my own restaurant empire one dish at a time.',
    mbti_type: 'ENTJ',
    location: { lat: 37.7949, lng: -122.3994, city: 'San Francisco', country: 'USA' }
  },
  {
    email: 'alex@test.com',
    password: 'password123',
    first_name: 'Alex',
    last_name: 'Rivera',
    date_of_birth: '1996-04-15',
    gender: 'male',
    bio: 'UX designer and vinyl collector. ENFP with a creative soul. Looking for someone to explore hidden gems and rooftop bars with.',
    mbti_type: 'ENFP',
    location: { lat: 37.7749, lng: -122.4094, city: 'Oakland', country: 'USA' }
  },
  {
    email: 'nathan@test.com',
    password: 'password123',
    first_name: 'Nathan',
    last_name: 'Brooks',
    date_of_birth: '1993-08-07',
    gender: 'male',
    bio: 'Architect and weekend surfer. ENTP who designs buildings by day and catches waves by dawn. Life is too short for boring conversations.',
    mbti_type: 'ENTP',
    location: { lat: 37.7849, lng: -122.4294, city: 'San Francisco', country: 'USA' }
  },
  {
    email: 'ethan@test.com',
    password: 'password123',
    first_name: 'Ethan',
    last_name: 'Park',
    date_of_birth: '1994-12-01',
    gender: 'male',
    bio: 'Documentary filmmaker and humanitarian. INFJ capturing stories that matter. Seeking someone who cares about making the world better.',
    mbti_type: 'INFJ',
    location: { lat: 37.7649, lng: -122.4394, city: 'San Francisco', country: 'USA' }
  },
  {
    email: 'ryan@test.com',
    password: 'password123',
    first_name: 'Ryan',
    last_name: 'Martinez',
    date_of_birth: '1991-05-22',
    gender: 'male',
    bio: 'CEO of a green energy startup. ENTJ on a mission to save the planet. Looking for a partner in crime who shares big ambitions.',
    mbti_type: 'ENTJ',
    location: { lat: 37.7749, lng: -122.4194, city: 'San Francisco', country: 'USA' }
  }
];

async function createDiscoverProfiles() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  console.log('Creating discover profiles for Alice...\n');

  try {
    for (const profile of discoverProfiles) {
      // Check if user already exists
      const existingUser = await client.query(
        'SELECT id FROM users WHERE email = $1',
        [profile.email]
      );

      if (existingUser.rows.length > 0) {
        console.log(`Skipping ${profile.first_name} - already exists`);
        continue;
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(profile.password, 10);

      // Insert user
      const result = await client.query(
        `INSERT INTO users (
          email, password_hash, first_name, last_name, date_of_birth, gender, bio,
          mbti_type, mbti_completed_at, location_lat, location_lng, location_city, location_country,
          age_min, age_max, max_distance_km, is_active
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), $9, $10, $11, $12, $13, $14, $15, true)
        RETURNING id`,
        [
          profile.email,
          hashedPassword,
          profile.first_name,
          profile.last_name,
          profile.date_of_birth,
          profile.gender,
          profile.bio,
          profile.mbti_type,
          profile.location.lat,
          profile.location.lng,
          profile.location.city,
          profile.location.country,
          25, // age_min
          40, // age_max
          50  // max_distance_km
        ]
      );

      const userId = result.rows[0].id;

      // Add MBTI preferences (they should prefer INTJ which is Alice's type)
      await client.query(
        `INSERT INTO mbti_preferences (user_id, preferred_mbti_type)
         VALUES ($1, 'INTJ'), ($1, 'INFJ'), ($1, 'ENTJ'), ($1, 'INTP')
         ON CONFLICT DO NOTHING`,
        [userId]
      );

      console.log(`Created: ${profile.first_name} (${profile.mbti_type}) - ${profile.location.city}`);
    }

    // Show Alice's discover pool
    const aliceResult = await client.query(
      "SELECT id FROM users WHERE email = 'alice@test.com'"
    );

    if (aliceResult.rows.length > 0) {
      const aliceId = aliceResult.rows[0].id;

      const discoverPool = await client.query(`
        SELECT u.first_name, u.mbti_type, u.location_city
        FROM users u
        JOIN mbti_preferences mp ON mp.preferred_mbti_type = u.mbti_type
        WHERE mp.user_id = $1
          AND u.id != $1
          AND u.is_active = true
          AND u.id NOT IN (SELECT swiped_id FROM swipes WHERE swiper_id = $1)
      `, [aliceId]);

      console.log(`\nAlice can now discover ${discoverPool.rows.length} profiles:`);
      discoverPool.rows.forEach(user => {
        console.log(`  - ${user.first_name} (${user.mbti_type}) - ${user.location_city}`);
      });
    }

    console.log('\nDone! Refresh the Discover screen to see new profiles.');

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.end();
  }
}

createDiscoverProfiles();
