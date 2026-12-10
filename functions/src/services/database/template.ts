import Template from '../../models/Template';
import { FilterQuery } from '../../models/types';
import FirestoreService from './firestore';

class Service {
  db: any;
  constructor(collection: string) {
    this.db = new FirestoreService(collection);
  }

  create(data: Partial<Template>, id?: string) {
    return this.db.create(data, id);
  }

  find(query: FilterQuery | null) {
    if (!query) {
      return this.db.find();
    }
    return this.db.find(query);
  }

  get(id: string) {
    return this.db.get(id);
  }

  patch(id: string, data: Partial<Template>) {
    return this.db.patch(id, data);
  }

  remove(id: string) {
    return this.db.remove(id);
  }
}

export default new Service('template');
