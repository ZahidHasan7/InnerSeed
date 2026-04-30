import { db } from '../src/config/firebase.js';

const list = async () => {
  const snapshot = await db.collection('children').get();
  if (snapshot.empty) {
    console.log('No children found.');
  } else {
    snapshot.docs.forEach(doc => {
      console.log(`ID: ${doc.id} | Name: ${doc.data().name}`);
    });
  }
  process.exit(0);
};

list().catch(console.error);
