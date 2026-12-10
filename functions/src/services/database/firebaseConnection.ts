import * as firebaseAdmin from "firebase-admin";

import * as serviceAccountKey from "../../../serviceAccountKey.json";

export default class FirestoreDatabase {
  private static db: FirebaseFirestore.Firestore;

  public static getInstance(): FirebaseFirestore.Firestore {
    if (this.db) {
      return this.db;
    } else {
      this.db = this.setupDatabase();
      return this.db;
    }
  }

  private static setupDatabase(): FirebaseFirestore.Firestore {
    const serviceAccount = serviceAccountKey as firebaseAdmin.ServiceAccount;
    if (!firebaseAdmin.apps.length) {
      firebaseAdmin.initializeApp({
        credential: firebaseAdmin.credential.cert(serviceAccount),
      });
    }

    const db = firebaseAdmin.firestore();

    return db;
  }
}
