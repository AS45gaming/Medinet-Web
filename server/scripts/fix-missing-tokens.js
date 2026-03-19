import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { nanoid } from 'nanoid';
import ServiceProvider from '../../models/ServiceProviderAdmin.js';

dotenv.config();

/**
 * Fix script to add tokens to service providers that are missing them
 * Usage: node scripts/fix-missing-tokens.js
 */

const fixMissingTokens = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log('✅ Connected to database\n');

    // Find providers without tokens or with empty tokens
    const providersWithoutTokens = await ServiceProvider.find({
      $or: [
        { uniqueToken: null },
        { uniqueToken: '' },
        { uniqueToken: { $exists: false } }
      ]
    });

    if (providersWithoutTokens.length === 0) {
      console.log('✅ All service providers have tokens!');
      console.log('💡 Running general check...\n');
      
      // Show all providers
      const allProviders = await ServiceProvider.find({}).select('email organizationName uniqueToken');
      allProviders.forEach((provider, index) => {
        console.log(`${index + 1}. ${provider.email}`);
        console.log(`   Token: ${provider.uniqueToken}`);
        console.log(`   Length: ${provider.uniqueToken?.length}`);
        console.log('');
      });
      
      process.exit(0);
    }

    console.log(`⚠️  Found ${providersWithoutTokens.length} service provider(s) without tokens\n`);

    for (const provider of providersWithoutTokens) {
      const newToken = nanoid(8);
      console.log(`Fixing: ${provider.email}`);
      console.log(`  Organization: ${provider.organizationName}`);
      console.log(`  New Token: ${newToken}`);
      
      provider.uniqueToken = newToken;
      await provider.save({ validateBeforeSave: false });
      
      console.log(`  ✅ Token assigned!\n`);
    }

    console.log('✅ All missing tokens have been fixed!');
    console.log('\n📋 Updated Service Providers:');
    console.log('─────────────────────────────────');
    
    for (const provider of providersWithoutTokens) {
      const updated = await ServiceProvider.findById(provider._id).select('email uniqueToken');
      console.log(`Email: ${updated.email}`);
      console.log(`Token: ${updated.uniqueToken}`);
      console.log('');
    }

    console.log('💡 Please share these tokens with the respective users!');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
  }
};

fixMissingTokens();





