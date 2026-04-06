import 'dotenv/config';
import { db } from '../src/config/firebase.js';

async function check() {
  const snapshot = await db.collection('trait_states').where('childId', '==', 'TEST_CHILD_123').get();
  console.log(snapshot.docs.map(doc => doc.data()));
  process.exit(0);
}
check();
