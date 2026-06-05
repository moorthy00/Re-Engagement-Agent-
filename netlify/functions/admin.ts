import * as adminNamespace from "firebase-admin";
const admin = adminNamespace.default || adminNamespace;

export function getAdminApp() {
  if (!admin.apps || !admin.apps.length) {
    // If running in Netlify with a service account provided via ENV
    const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;
    
    if (serviceAccountJson) {
      try {
        const credentials = JSON.parse(serviceAccountJson);
        admin.initializeApp({
          credential: admin.credential.cert(credentials)
        });
      } catch (e) {
        console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT env var", e);
        admin.initializeApp();
      }
    } else {
      // Fallback (works locally with emulators or if GOOGLE_APPLICATION_CREDENTIALS is set)
      admin.initializeApp();
    }
  }
  
  return admin;
}

export const getDb = () => getAdminApp().firestore();
