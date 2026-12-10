import * as admin from 'firebase-admin';
import { ServiceAccount } from 'firebase-admin';
import serviceAccount = require('../../serviceAccountKey.json');
import 'firebase-functions';

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount as ServiceAccount),
  });
}
// if (!admin.apps.length) {
//     admin.initializeApp({
//     credential: admin.credential.applicationDefault(),
//   });
// }

const firestore = admin.firestore();
firestore.settings({ ignoreUndefinedProperties: true });

export function getAdmin() {
  return admin;
}
export function getFirestore() {
  return firestore;
}
