import mongoose from 'mongoose';
import dotenv from 'dotenv';
import ServiceProvider from '../../models/ServiceProviderAdmin.js';

dotenv.config();

/**
 * Quick script to retrieve the correct token for a service provider
 * Usage: node scripts/get-token.js <email>
 */

const getToken = async (email) => {
  try {
    if (!email) {
      console.log('❌ Please provide an email address');
      console.log('Usage: node scripts/get-token.js <email>');
      process.exit(1);
    }

    await mongoose.connect(process.env.DATABASE_URL);
    console.log('✅ Connected to database\n');

    const provider = await ServiceProvider.findOne({ email }).select('email organizationName uniqueToken');
    
    if (!provider) {
      console.log(`❌ Service provider not found: ${email}`);
      console.log('💡 Check if the email is correct');
      process.exit(1);
    }

    console.log('═══════════════════════════════════════════════');
    console.log('         SERVICE PROVIDER LOGIN TOKEN          ');
    console.log('═══════════════════════════════════════════════\n');
    
    console.log('📧 Email:', provider.email);
    console.log('🏥 Organization:', provider.organizationName);
    console.log('\n🔑 YOUR LOGIN TOKEN:');
    console.log('┌─────────────────────────────────────────────┐');
    console.log(`│                                             │`);
    console.log(`│          ${provider.uniqueToken || 'NOT SET'}                        │`);
    console.log(`│                                             │`);
    console.log('└─────────────────────────────────────────────┘\n');
    
    console.log('💡 Copy this token exactly (case-sensitive)');
    console.log('💡 Use it to login to the Service Provider Portal\n');
    
    if (!provider.uniqueToken) {
      console.log('⚠️  WARNING: No token found!');
      console.log('💡 Run: node scripts/fix-missing-tokens.js');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
  }
};

const email = process.argv[2];
getToken(email);





