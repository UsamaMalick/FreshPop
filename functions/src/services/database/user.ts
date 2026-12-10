import User from '../../models/User';
import { FilterArray } from '../../models/types';
import FirestoreService from './firestore';

class Service {
  db: any;
  constructor(collection: string) {
    this.db = new FirestoreService(collection);
  }

  create(id: string, data: Partial<User>) {
    return this.db.create(data, id);
  }

  find(query: FilterArray | null) {
    if (!query) {
      return this.db.find();
    }
    return this.db.find(query);
  }

  get(id: string) {
    return this.db.get(id);
  }

  patch(id: string, data: Partial<User>) {
    return this.db.patch(id, data);
  }

  remove(id: string) {
    return this.db.remove(id);
  }
}

const service = new Service('users');

export default service;
