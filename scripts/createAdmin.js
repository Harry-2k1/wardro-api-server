// Usage: npm run create-admin -- admin@example.com "Strong#Password1" "Full Name" [superadmin|manager|editor]
import bcrypt from 'bcryptjs';
import { connectDb, disconnectDb } from '../src/config/db.js';
import { Admin } from '../src/models/index.js';

const [email, password, name = 'Admin', role = 'superadmin'] = process.argv.slice(2);

if (!email || !password || password.length < 10) {
  console.error('Usage: npm run create-admin -- <email> <password (min 10 chars)> [name] [role]');
  process.exit(1);
}

await connectDb();
const passwordHash = await bcrypt.hash(password, 12);
await Admin.findOneAndUpdate(
  { email: email.toLowerCase() },
  { email: email.toLowerCase(), name, role, passwordHash, active: true },
  { upsert: true, returnDocument: 'after' },
);
console.info(`Admin ${email} (${role}) is ready.`);
await disconnectDb();
