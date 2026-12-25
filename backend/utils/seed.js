const { connectDB, disconnectDB } = require('../config/db');
const { seedDemoData } = require('../services/seedData');

async function run() {
  try {
    await connectDB();
    const result = await seedDemoData();
    console.log('[Seed] Done:', result);
    await disconnectDB();
    process.exit(0);
  } catch (err) {
    console.error('[Seed] Failed:', err);
    process.exit(1);
  }
}

run();
