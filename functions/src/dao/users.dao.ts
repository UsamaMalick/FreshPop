// import firebaseAdmin from "firebase-admin";
import { IUsersDao, IUserAccountDetails } from "./interfaces/users.interface";
import FirestoreDatabase from "../services/database/firebaseConnection";

export default class UsersDao implements IUsersDao {
  private firestore: FirebaseFirestore.Firestore;

  constructor() {
    this.firestore = FirestoreDatabase.getInstance();
  }

  public async getOne(id: string): Promise<FirebaseFirestore.DocumentData> {
    try {
      const result = await this.firestore.collection("users").doc(id).get();
      return result.data();
    } catch (error) {
      console.log("err", error);
    }
  }

  public async updateOne(id: string, updates: any): Promise<void> {
    try {
      const ref = this.firestore.collection("users").doc(id);
      await ref.set(updates, { merge: true });
    } catch (error) {
      console.log("err", error);
    }
  }
}
