const axios = require('axios');
const { Client } = require('pg');
require('dotenv').config();

const API_URL = 'http://localhost:5000/api';

// Test users data
const testUsers = [
  {
    email: 'alice@test.com',
    password: 'password123',
    first_name: 'Alice',
    last_name: 'Johnson',
    date_of_birth: '1995-03-15',
    gender: 'female',
    bio: 'Adventure seeker and coffee enthusiast ☕ Love hiking, photography, and deep conversations. INTJ looking for meaningful connections!',
    mbti_type: 'INTJ',
    mbti_preferences: ['ENFP', 'ENTP', 'INFJ', 'ENTJ'],
    location: { lat: 37.7749, lng: -122.4194, city: 'San Francisco', country: 'USA' },
    age_min: 25, age_max: 35, max_distance_km: 50
  },
  {
    email: 'bob@test.com',
    password: 'password123',
    first_name: 'Bob',
    last_name: 'Smith',
    date_of_birth: '1992-07-22',
    gender: 'male',
    bio: 'Software engineer by day, musician by night 🎸 ENFP who loves spontaneous road trips and trying new restaurants.',
    mbti_type: 'ENFP',
    mbti_preferences: ['INTJ', 'INFJ', 'ENTJ', 'ENFJ'],
    location: { lat: 37.7849, lng: -122.4094, city: 'San Francisco', country: 'USA' },
    age_min: 24, age_max: 35, max_distance_km: 30
  },
  {
    email: 'carol@test.com',
    password: 'password123',
    first_name: 'Carol',
    last_name: 'Martinez',
    date_of_birth: '1997-11-08',
    gender: 'female',
    bio: 'Yoga instructor and plant mom 🌱 INFJ seeking authentic connections. Love books, art galleries, and cozy cafes.',
    mbti_type: 'INFJ',
    mbti_preferences: ['ENFP', 'ENTP', 'INTJ', 'INFP'],
    location: { lat: 37.7649, lng: -122.4294, city: 'San Francisco', country: 'USA' },
    age_min: 25, age_max: 32, max_distance_km: 40
  },
  {
    email: 'david@test.com',
    password: 'password123',
    first_name: 'David',
    last_name: 'Chen',
    date_of_birth: '1994-01-30',
    gender: 'male',
    bio: 'Entrepreneur and fitness enthusiast 💪 ENTJ who loves challenges and meaningful conversations over good wine.',
    mbti_type: 'ENTJ',
    mbti_preferences: ['INFJ', 'INTJ', 'ENFP', 'INFP'],
    location: { lat: 37.7949, lng: -122.3994, city: 'San Francisco', country: 'USA' },
    age_min: 26, age_max: 35, max_distance_km: 35
  },
  {
    email: 'emma@test.com',
    password: 'password123',
    first_name: 'Emma',
    last_name: 'Williams',
    date_of_birth: '1996-05-12',
    gender: 'female',
    bio: 'Artist and dreamer ✨ INFP who believes in serendipity. Love indie movies, stargazing, and meaningful late-night talks.',
    mbti_type: 'INFP',
    mbti_preferences: ['ENFJ', 'ENTJ', 'INFJ', 'ENFP'],
    location: { lat: 37.7549, lng: -122.4394, city: 'San Francisco', country: 'USA' },
    age_min: 24, age_max: 33, max_distance_km: 45
  },
  {
    email: 'frank@test.com',
    password: 'password123',
    first_name: 'Frank',
    last_name: 'Anderson',
    date_of_birth: '1993-09-18',
    gender: 'male',
    bio: 'Data scientist and board game geek 🎲 ENTP always up for intellectual debates and exploring new places.',
    mbti_type: 'ENTP',
    mbti_preferences: ['INTJ', 'INFJ', 'ENFJ', 'ENTJ'],
    location: { lat: 37.7849, lng: -122.4194, city: 'San Francisco', country: 'USA' },
    age_min: 25, age_max: 34, max_distance_km: 50
  },
  // Chinese-speaking users
  {
    email: 'xiaoming@test.com',
    password: 'password123',
    first_name: '小明',
    last_name: '王',
    date_of_birth: '1994-06-20',
    gender: 'male',
    bio: '程序员一枚 💻 喜欢打篮球、看电影、研究新技术。INTP理性派，寻找能聊得来的朋友～',
    mbti_type: 'INTP',
    mbti_preferences: ['ENTJ', 'ENFJ', 'INFJ', 'ESTJ'],
    location: { lat: 31.2304, lng: 121.4737, city: 'Shanghai', country: 'China' },
    age_min: 23, age_max: 32, max_distance_km: 30
  },
  {
    email: 'xiaoli@test.com',
    password: 'password123',
    first_name: '小丽',
    last_name: '李',
    date_of_birth: '1996-02-14',
    gender: 'female',
    bio: '设计师 🎨 热爱生活，喜欢旅行和摄影。ENFJ喜欢认识新朋友，一起探索这个世界吧！',
    mbti_type: 'ENFJ',
    mbti_preferences: ['INFP', 'INTP', 'ISFP', 'ENFP'],
    location: { lat: 31.2304, lng: 121.4737, city: 'Shanghai', country: 'China' },
    age_min: 25, age_max: 35, max_distance_km: 40
  },
  {
    email: 'jiahui@test.com',
    password: 'password123',
    first_name: '佳慧',
    last_name: '张',
    date_of_birth: '1995-08-08',
    gender: 'female',
    bio: '金融行业搬砖人 📊 下班后喜欢瑜伽和烘焙。ISFJ温柔细心，希望遇到真诚的你～',
    mbti_type: 'ISFJ',
    mbti_preferences: ['ESTP', 'ESFP', 'ENFP', 'ENTP'],
    location: { lat: 39.9042, lng: 116.4074, city: 'Beijing', country: 'China' },
    age_min: 26, age_max: 36, max_distance_km: 25
  },
  {
    email: 'wei@test.com',
    password: 'password123',
    first_name: '伟',
    last_name: '陈',
    date_of_birth: '1991-12-01',
    gender: 'male',
    bio: '创业中 🚀 连续创业者，热爱挑战。ENTJ目标明确，寻找志同道合的伙伴一起成长！',
    mbti_type: 'ENTJ',
    mbti_preferences: ['INTP', 'INTJ', 'ENFP', 'INFJ'],
    location: { lat: 22.5431, lng: 114.0579, city: 'Shenzhen', country: 'China' },
    age_min: 25, age_max: 35, max_distance_km: 50
  }
];

async function createTestUser(userData) {
  try {
    console.log(`\n📝 Creating user: ${userData.first_name} (${userData.mbti_type})...`);

    // 1. Register user
    let registerRes;
    try {
      registerRes = await axios.post(`${API_URL}/auth/register`, {
        email: userData.email,
        password: userData.password,
        first_name: userData.first_name,
        date_of_birth: userData.date_of_birth
      });
    } catch (error) {
      if (error.response?.data?.error === 'Email already registered') {
        console.log(`⏭️  User ${userData.first_name} already exists, skipping...`);
        return null;
      }
      throw error;
    }

    const { accessToken, user } = registerRes.data;
    const userId = user.id;
    console.log(`✓ Registered: ${userData.first_name} (ID: ${userId})`);

    const headers = { Authorization: `Bearer ${accessToken}` };

    // 2. Update profile
    await axios.put(`${API_URL}/users/profile`, {
      last_name: userData.last_name,
      gender: userData.gender,
      bio: userData.bio,
      age_min: userData.age_min,
      age_max: userData.age_max,
      max_distance_km: userData.max_distance_km
    }, { headers });
    console.log(`✓ Updated profile`);

    // 3. Update location
    await axios.put(`${API_URL}/users/location`, {
      latitude: userData.location.lat,
      longitude: userData.location.lng,
      city: userData.location.city,
      country: userData.location.country
    }, { headers });
    console.log(`✓ Set location: ${userData.location.city}`);

    // 4. Submit MBTI test (simplified - just set the type directly via database)
    const client = new Client({ connectionString: process.env.DATABASE_URL });
    await client.connect();

    await client.query(
      'UPDATE users SET mbti_type = $1, mbti_completed_at = NOW() WHERE id = $2',
      [userData.mbti_type, userId]
    );
    console.log(`✓ Set MBTI type: ${userData.mbti_type}`);

    // 5. Set MBTI preferences
    await axios.put(`${API_URL}/mbti/preferences`, {
      preferences: userData.mbti_preferences
    }, { headers });
    console.log(`✓ Set MBTI preferences: ${userData.mbti_preferences.join(', ')}`);

    await client.end();

    console.log(`✅ User ${userData.first_name} created successfully!`);
    return { userId, accessToken };

  } catch (error) {
    console.error(`❌ Error creating ${userData.first_name}:`, error.response?.data || error.message);
    throw error;
  }
}

async function createSwipesAndMatches(users) {
  console.log('\n💕 Creating swipes and matches...\n');

  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  try {
    // Alice likes Bob, Bob likes Alice -> Match!
    await client.query(
      'INSERT INTO swipes (swiper_id, swiped_id, direction) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
      [users[0].userId, users[1].userId, 'like']
    );
    await client.query(
      'INSERT INTO swipes (swiper_id, swiped_id, direction) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
      [users[1].userId, users[0].userId, 'like']
    );

    const user1 = users[0].userId < users[1].userId ? users[0].userId : users[1].userId;
    const user2 = users[0].userId < users[1].userId ? users[1].userId : users[0].userId;
    await client.query(
      'INSERT INTO matches (user1_id, user2_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [user1, user2]
    );
    console.log('✓ Alice ❤️ Bob - Matched!');

    // Carol likes David, David likes Carol -> Match!
    await client.query(
      'INSERT INTO swipes (swiper_id, swiped_id, direction) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
      [users[2].userId, users[3].userId, 'like']
    );
    await client.query(
      'INSERT INTO swipes (swiper_id, swiped_id, direction) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
      [users[3].userId, users[2].userId, 'like']
    );

    const user3 = users[2].userId < users[3].userId ? users[2].userId : users[3].userId;
    const user4 = users[2].userId < users[3].userId ? users[3].userId : users[2].userId;
    await client.query(
      'INSERT INTO matches (user1_id, user2_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [user3, user4]
    );
    console.log('✓ Carol ❤️ David - Matched!');

    // Emma likes Frank (one-way, no match yet)
    await client.query(
      'INSERT INTO swipes (swiper_id, swiped_id, direction) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
      [users[4].userId, users[5].userId, 'like']
    );
    console.log('✓ Emma likes Frank (waiting for Frank to swipe)');

    // Alice passes on Carol
    await client.query(
      'INSERT INTO swipes (swiper_id, swiped_id, direction) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
      [users[0].userId, users[2].userId, 'pass']
    );
    console.log('✓ Alice passed on Carol');

  } catch (error) {
    console.error('Error creating swipes:', error.message);
  }

  await client.end();
}

async function main() {
  console.log('🚀 Creating test users for MBTI Dating App...\n');
  console.log('=' .repeat(50));

  const createdUsers = [];

  // Create all users
  for (const userData of testUsers) {
    const user = await createTestUser(userData);
    if (user) {
      createdUsers.push(user);
    }
    await new Promise(resolve => setTimeout(resolve, 500)); // Small delay between users
  }

  console.log('\n' + '='.repeat(50));

  if (createdUsers.length === 0) {
    console.log('\n⏭️  All test users already exist!');
    console.log('\n📱 Login with any of these accounts:');
    testUsers.forEach((user, index) => {
      console.log(`${index + 1}. ${user.email} / ${user.password}`);
    });
    return;
  }

  console.log(`\n✅ Successfully created ${createdUsers.length} new test users!`);

  // Create swipes and matches
  await createSwipesAndMatches(createdUsers);

  console.log('\n' + '='.repeat(50));
  console.log('\n📱 Test Users Created:\n');
  testUsers.forEach((user, index) => {
    console.log(`${index + 1}. ${user.first_name} ${user.last_name} (${user.mbti_type})`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Password: ${user.password}`);
    console.log(`   Bio: ${user.bio.substring(0, 50)}...`);
    console.log('');
  });

  console.log('🎉 All done! You can now login with any of these accounts.');
  console.log('\n💡 Tip: Try logging in as Alice or Bob to see their match!');
}

main().catch(console.error);
