import { Embed } from '../../models/Embed';
import { FilterQuery } from '../../models/types';
import FirestoreService from '../database/firestore';

class Service {
  db: any;

  constructor(collection: string, shop: string) {
    this.db = new FirestoreService(collection);
  }

  create(data: Partial<Embed>) {
    return this.db.create(data);
  }

  find(query: FilterQuery) {
    if (!query) {
      return this.db.find();
    }
    return this.db.find(query);
  }

  get(id: string) {
    return this.db.get(id);
  }

  patch(id: string, data: Partial<Embed>) {
    return this.db.patch(id, data);
  }

  remove(id: string) {
    return this.db.remove(id);
  }
}

const EmbedsService = new Service('embeds', '');
export default EmbedsService;
