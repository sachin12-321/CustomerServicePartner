const mongoose = require('mongoose');
const env = require('./env');

let memoryServer = null;

async function connectDB() {
  mongoose.set('strictQuery', true);

  try {
    await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 4000,
    });
    console.log(`[DB] Connected to MongoDB at ${mongoose.connection.host}/${mongoose.connection.name}`);
    return { inMemory: false };
  } catch (err) {
    if (env.isDev && env.allowInMemoryDb) {
      console.warn(`[DB] Could not reach MongoDB (${err.message}). Starting mongodb-memory-server development fallback...`);
      try {
        const { MongoMemoryServer } = require('mongodb-memory-server');
        memoryServer = await MongoMemoryServer.create();
        const memUri = memoryServer.getUri('workconnect');
        await mongoose.connect(memUri);
        console.log('[DB] Connected to in-memory MongoDB (development fallback; data resets on restart).');
        return { inMemory: true };
      } catch (memErr) {
        console.error('[DB] In-memory MongoDB fallback failed:', memErr.message);
        throw memErr;
      }
    }
    throw err;
  }
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
