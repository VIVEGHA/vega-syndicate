import mongoose from 'mongoose';

let memoryServer = null;

/**
 * Connects Mongoose to the configured MongoDB URI, falling back to an
 * in-memory MongoDB instance when USE_IN_MEMORY_DB=true in non-production
 * environments or when no local MongoDB daemon is running during dev.
 */
export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  const allowMemory = process.env.USE_IN_MEMORY_DB === 'true';

  if (uri && !allowMemory) {
    await mongoose.connect(uri);
    console.log(`Connected to MongoDB: ${mongoose.connection.name}`);
    return { inMemory: false };
  }

  if (uri && allowMemory) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
      console.log(`Connected to MongoDB: ${mongoose.connection.name}`);
      return { inMemory: false };
    } catch {
      console.log('Local MongoDB unavailable; starting in-memory MongoDB for dev...');
    }
  }

  const { MongoMemoryServer } = await import('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create({
    binary: { version: process.env.MONGOMS_VERSION || '6.0.14' }
  });
  const memUri = memoryServer.getUri('vega_syndicate');
  await mongoose.connect(memUri);
  console.log('Connected to in-memory MongoDB (vega_syndicate)');
  return { inMemory: true };
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
