// Production runs with autoIndex off, so run this after every deploy that changes a schema index.
import { connectDb, disconnectDb } from '../src/config/db.js';
import * as M from '../src/models/index.js';

await connectDb();
for (const Model of Object.values(M)) {
  const dropped = await Model.syncIndexes();
  console.info(`${Model.modelName}: indexes in sync${dropped.length ? ` (dropped ${dropped.join(', ')})` : ''}`);
}
await disconnectDb();
