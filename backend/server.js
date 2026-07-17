import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import app from './app.js';
import { connectDB } from './config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret.length < 32) {
  if (process.env.NODE_ENV === 'production') {
    console.error('JWT_SECRET must be at least 32 characters');
    process.exit(1);
  }

  console.warn('JWT_SECRET missing or too short, using development fallback');
  process.env.JWT_SECRET = 'development-secret-change-me-in-production-123456';
}

connectDB()
  .then(() => app.listen(process.env.PORT || 5000, '0.0.0.0', () => {
    console.log(`API running on http://localhost:${process.env.PORT || 5000}`);
  }))
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
