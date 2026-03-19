import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import Admin from '../models/admin.js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '../.env') });

async function createSuperAdmin() {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(process.env.DATABASE_URL);
    console.log('✅ Connected to MongoDB');

    // Check if super admin already exists
    const existingAdmin = await Admin.findOne({ role: 'super_admin' });
    
    if (existingAdmin) {
      console.log('⚠️  Super admin already exists:');
      console.log('   Email:', existingAdmin.email);
      console.log('   Name:', existingAdmin.name);
      console.log('');
      console.log('To create another admin, use the API:');
      console.log('POST /api/admin/create');
      
      await mongoose.disconnect();
      process.exit(0);
    }

    // Create super admin
    console.log('🔄 Creating super admin...');
    
    const hashedPassword = await bcrypt.hash('plaban@123A', 10);
    
    const superAdmin = new Admin({
      email: 'plabanmohanty.123@gmail.com',
      password: hashedPassword,
      name: 'Plaban Mohanty',
      role: 'super_admin',
      permissions: ['all'],
      isActive: true
    });
    
    await superAdmin.save();
    
    console.log('');
    console.log('✅ Super admin created successfully!');
    console.log('');
    console.log('📋 Login Credentials:');
    console.log('   Email: plabanmohanty.123@gmail.com');
    console.log('   Password: plaban@123A');
    console.log('');
    console.log('⚠️  IMPORTANT: Keep your password secure!');
    console.log('');
    console.log('🔐 To login, send POST request to:');
    console.log('   http://localhost:4000/api/admin/login');
    console.log('');
    console.log('📝 Request body:');
    console.log('   {');
    console.log('     "email": "plabanmohanty.123@gmail.com",');
    console.log('     "password": "plaban@123A"');
    console.log('   }');
    console.log('');
    
    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating super admin:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

createSuperAdmin();


