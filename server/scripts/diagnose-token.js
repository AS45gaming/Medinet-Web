import mongoose from 'mongoose';
import dotenv from 'dotenv';
import ServiceProvider from '../../models/ServiceProviderAdmin.js';

dotenv.config();

/**
 * Diagnostic script to check Service Provider tokens
 * Usage: node scripts/diagnose-token.js <email>
 */

const diagnoseToken = async (email) => {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log('✅ Connected to database\n');

    if (!email) {
      console.log('📋 Listing all service providers:\n');
      const providers = await ServiceProvider.find({}).select('email organizationName uniqueToken createdAt');
      
      if (providers.length === 0) {
        console.log('❌ No service providers found in database');
        console.log('💡 Please register a new service provider first');
        process.exit(0);
      }

      providers.forEach((provider, index) => {
        console.log(`${index + 1}. Email: ${provider.email}`);
        console.log(`   Organization: ${provider.organizationName}`);
        console.log(`   Token: ${provider.uniqueToken || 'NOT SET'}`);
        console.log(`   Token Type: ${provider.uniqueToken ? (isNaN(provider.uniqueToken) ? 'Alphanumeric (nanoid)' : 'Numeric (old format)') : 'MISSING'}`);
        console.log(`   Token Length: ${provider.uniqueToken?.length || 0}`);
        console.log(`   Created: ${provider.createdAt}`);
        console.log('');
      });
      
      console.log(`\n💡 To check a specific user: node scripts/diagnose-token.js <email>`);
      process.exit(0);
    }

    console.log(`🔍 Checking service provider: ${email}\n`);
    
    const provider = await ServiceProvider.findOne({ email }).select('+password +uniqueToken');
    
    if (!provider) {
      console.log('❌ Service provider not found');
      console.log('💡 Check if email is correct or register first');
      process.exit(1);
    }

    console.log('✅ Service Provider Found:');
    console.log('─────────────────────────────────');
    console.log(`Email: ${provider.email}`);
    console.log(`Organization: ${provider.organizationName}`);
    console.log(`Type: ${provider.organizationType}`);
    console.log(`Created: ${provider.createdAt}`);
    console.log('');
    
    console.log('🔑 Token Information:');
    console.log('─────────────────────────────────');
    if (!provider.uniqueToken) {
      console.log('❌ CRITICAL: No unique token set!');
      console.log('💡 This user needs to be migrated. Run fix script.');
    } else {
      console.log(`Token: ${provider.uniqueToken}`);
      console.log(`Token Length: ${provider.uniqueToken.length}`);
      console.log(`Token Type: ${isNaN(provider.uniqueToken) ? 'Alphanumeric (nanoid)' : 'Numeric (old format)'}`);
      console.log(`Has Whitespace: ${provider.uniqueToken !== provider.uniqueToken.trim() ? 'YES (PROBLEM!)' : 'No'}`);
      console.log(`Trimmed Token: "${provider.uniqueToken.trim()}"`);
      
      // Character analysis
      console.log('\n📊 Character Analysis:');
      for (let i = 0; i < provider.uniqueToken.length; i++) {
        const char = provider.uniqueToken[i];
        const code = char.charCodeAt(0);
        console.log(`  [${i}] '${char}' (ASCII: ${code})`);
      }
    }
    
    console.log('');
    console.log('🔐 Password Status:');
    console.log('─────────────────────────────────');
    console.log(`Password Hash: ${provider.password ? 'Set ✓' : 'NOT SET ✗'}`);
    console.log(`Hash Length: ${provider.password?.length || 0}`);
    console.log(`Is Bcrypt Hash: ${provider.password?.startsWith('$2') ? 'Yes ✓' : 'No ✗'}`);
    
    console.log('\n✅ Diagnostic complete!');
    console.log('\n💡 To test login, use these exact credentials:');
    console.log(`   Email: ${provider.email}`);
    console.log(`   Token: ${provider.uniqueToken}`);

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
  }
};

const email = process.argv[2];
diagnoseToken(email);





