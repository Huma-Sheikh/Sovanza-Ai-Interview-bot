import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

// Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/interviewrep';

async function dropOldIndexes() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    const collection = db.collection('invoices');

    // Get all indexes
    const indexes = await collection.indexes();
    console.log('Current indexes:', indexes);

    // Drop the old invoiceId index if it exists
    try {
      await collection.dropIndex('invoiceId_1');
      console.log('✅ Successfully dropped invoiceId_1 index');
    } catch (error) {
      if (error.code === 27 || error.codeName === 'IndexNotFound') {
        console.log('ℹ️  invoiceId_1 index does not exist (already removed)');
      } else {
        console.error('Error dropping invoiceId_1 index:', error.message);
      }
    }

    // List remaining indexes
    const remainingIndexes = await collection.indexes();
    console.log('\nRemaining indexes:');
    remainingIndexes.forEach(index => {
      console.log(`  - ${index.name}: ${JSON.stringify(index.key)}`);
    });

    await mongoose.disconnect();
    console.log('\n✅ Done! Disconnected from MongoDB');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

dropOldIndexes();

