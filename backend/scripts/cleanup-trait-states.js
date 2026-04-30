/**
 * STANDALONE CLEANUP SCRIPT (CommonJS for maximum compatibility)
 * Run this to clear corrupted trait_states data:
 *   node scripts/cleanup-trait-states.js <childId>
 */

const admin = require('firebase-admin');
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const serviceAccountPath = process.env.FIREBASE_ADMIN_KEY_PATH || './firebase-admin-key.json';
const absolutePath = path.resolve(process.cwd(), serviceAccountPath);

try {
  admin.initializeApp({
    credential: admin.credential.cert(absolutePath)
  });
  console.log('✅ Firebase initialized successfully.');
} catch (error) {
  console.error('❌ Firebase initialization error:', error.message);
  process.exit(1);
}

const db = admin.firestore();
const childId = process.argv[2];

if (!childId) {
  console.error('Usage: node scripts/cleanup-trait-states.js <childId>');
  process.exit(1);
}

const cleanup = async () => {
  console.log(`🔍 Finding trait_states for child: ${childId}`);

  const snapshot = await db.collection('trait_states')
    .where('childId', '==', childId)
    .get();

  if (snapshot.empty) {
    console.log('ℹ️  No trait_states found — nothing to delete.');
  } else {
    console.log(`🗑️  Deleting ${snapshot.docs.length} trait_state documents...`);
    const batchSize = 400;
    const docs = snapshot.docs;
    for (let i = 0; i < docs.length; i += batchSize) {
      const batch = db.batch();
      docs.slice(i, i + batchSize).forEach(doc => batch.delete(doc.ref));
      await batch.commit();
      console.log(`  Processed ${Math.min(i + batchSize, docs.length)} / ${docs.length}`);
    }
  }

  // Also reset the child's trait scores to zero
  console.log(`🔄 Resetting trait scores for child: ${childId}`);
  await db.collection('children').doc(childId).update({
    traits: {},
    updatedAt: new Date().toISOString()
  });

  console.log(`✨ DONE. Data reset for child ${childId}.`);
  process.exit(0);
};

cleanup().catch(err => {
  console.error('❌ Cleanup failed:', err);
  process.exit(1);
});
