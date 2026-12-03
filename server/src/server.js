import 'dotenv/config';
import { connectDatabase } from './config/db.js';
import { createApp } from './app.js';
import { seedInitialData } from './seed/seedData.js';

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  const { inMemory } = await connectDatabase();

  // Auto-seed when using in-memory DB or if database has no admin yet
  await seedInitialData({ forceIfEmpty: true });
  if (inMemory) {
    console.log('Seeded default Vega Syndicate catalog, branches, reviews, and enquiry history.');
  }

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`Vega Syndicate server listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
