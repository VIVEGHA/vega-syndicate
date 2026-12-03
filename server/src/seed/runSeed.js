import 'dotenv/config';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { seedInitialData } from './seedData.js';

async function run() {
  await connectDatabase();
  await seedInitialData({ forceIfEmpty: false });
  console.log('Database seeded successfully.');
  await disconnectDatabase();
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
