// Runs the API against a local in-memory MongoDB (persisted to .mongo-data) for machines without MongoDB installed.
import fs from 'node:fs';
import path from 'node:path';
import { MongoMemoryServer } from 'mongodb-memory-server';

const dbPath = path.resolve('.mongo-data');
const firstRun = !fs.existsSync(dbPath);
fs.mkdirSync(dbPath, { recursive: true });

const mongod = await MongoMemoryServer.create({
  instance: { dbPath, storageEngine: 'wiredTiger', port: 27027 },
});
process.env.MONGO_URI = mongod.getUri('wardro');
process.env.JWT_ACCESS_SECRET ||= 'dev-access-secret-please-change-0123456789';
process.env.JWT_REFRESH_SECRET ||= 'dev-refresh-secret-please-change-0123456789';
console.info(`[dev:memory] MongoDB at ${process.env.MONGO_URI}`);

const { connectDb } = await import('../src/config/db.js');
const { Product } = await import('../src/models/index.js');
if (firstRun || process.argv.includes('--reseed')) {
  await connectDb();
  if (!(await Product.estimatedDocumentCount()) || process.argv.includes('--reseed')) {
    const { seed } = await import('./seed.js');
    await seed({ reset: true });
  }
}

const stop = async () => {
  await mongod.stop({ doCleanup: false });
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);

await import('../src/server.js');
