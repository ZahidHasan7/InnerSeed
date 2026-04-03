import admin from 'firebase-admin';

try {
  const serviceAccountPath = process.env.FIREBASE_ADMIN_KEY_PATH;
  
  if (serviceAccountPath) {
    // We need to resolve the relative path since we are running from `backend/`
    const absolutePath = require('path').resolve(process.cwd(), serviceAccountPath);
    admin.initializeApp({
      credential: admin.credential.cert(absolutePath)
    });
  } else {
    admin.initializeApp();
  }
  
  console.log('Firebase initialized successfully.');
} catch (error) {
  console.error('Firebase initialization error:', error.message);
}

const db = admin.firestore();

export { admin, db };