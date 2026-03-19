import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Absolute path ensure we load .env regardless of where the app is started from
dotenv.config({ path: path.join(__dirname, '.env') });

console.log('✅ Environment initialized with absolute path logic');
if (process.env.JWT_SECRET) {
    console.log('✅ JWT_SECRET is loaded');
} else {
    console.warn('⚠️ JWT_SECRET is MISSING in environment! Check .env file.');
}