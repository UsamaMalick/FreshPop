import * as functions from 'firebase-functions';
import 'firebase-functions';

import { FilterArray, FilterQuery } from '../../models/types';
import { getFirestore } from '../admin';

export default class FirestoreCRUDService {
  collection: FirebaseFirestore.CollectionReference<FirebaseFirestore.DocumentData>;

  constructor(collection: string) {
    if (
      undefined !== functions.config() &&
      undefined !== functions.config().freshpopaps?.enviroment
    ) {
      this.collection = getFirestore()
        .collection('environments')
        .doc(functions.config().freshpopaps.enviroment)
        .collection(collection);
    } else {
      this.collection = getFirestore()
        .collection('environments')
        .doc('test')
        .collection(collection);
    }
  }

  getCollection() {
    return this.collection;
  }

  _create(data = {}) {
    return this.collection.add(data).catch((err: Error) => {
      console.log('error:', err);
      throw new Error('Unable to create item');
    });
  }

  _createWithId(data = {}, id: string) {
    return this.collection.doc(id).set(data);
  }

  create(data: any = {}, id?: string) {
    if (id) {
      return this._createWithId(
        { ...data, createdAt: new Date().toISOString() },
        id
      )
        .then(() => this.get(id))
        .catch((err: Error) => {
          console.log('error:', err);
          throw new Error('Unable to create item');
        });
    } else {
      return this._create({ ...data, createdAt: new Date().toISOString() })
        .then((result) => this.get(result.id))
        .catch((err: Error) => {
          console.log('error:', err);
          throw new Error('Unable to create item');
        });
    }
  }

  _find(query: FilterArray | Array<FilterArray> | undefined) {
    if (!query) {
      return this.collection.get();
    }

    const ref = this.collection;
    if (Array.isArray(query[0])) {
      const [first, second, third] = query;

      if (
        Array.isArray(first) &&
        Array.isArray(second) &&
        Array.isArray(third)
      ) {
        return ref
          .where(first[0], first[1], first[2])
          .where(
            second[0],
            second[1] as FirebaseFirestore.WhereFilterOp,
            second[2]
          )
          .where(
            third[0],
            third[1] as FirebaseFirestore.WhereFilterOp,
            third[2]
          )
          .get();
      }
      if (Array.isArray(first) && Array.isArray(second)) {
        return ref
          .where(first[0], first[1], first[2])
          .where(second[0], second[1], second[2])
          .get();
      }
      if (Array.isArray(first)) {
        return ref.where(first[0], first[1], first[2]).get();
      }
    } else {
      const [op, fil, val] = query;
      return this.collection
        .where(op, fil as FirebaseFirestore.WhereFilterOp, val)
        .get();
    }
  }

  find(query?: FilterQuery): Promise<any[]> {
    return this._find(query).then((snapShot) =>
      snapShot.docs.map((doc) => ({ ...doc.data(), id: doc.id }))
    );
  }

  _get(id: string) {
    return this.collection.doc(id).get();
  }

  get(id: string): Promise<any> {
    if (!id) {
      throw new Error('Invalid id');
    }
    return this._get(id)
      .then((querySnapshot) => {
        if (querySnapshot.exists) {
          return {
            ...querySnapshot.data(),
            id,
          };
        } else {
          throw new Error('Not found');
        }
      })
      .catch(() => {
        throw new Error('Not found');
      });
  }

  _patch(id: string, data: any) {
    return this.collection.doc(id).set(data, { merge: true });
  }

  patch(id: string, data: any) {
    return this._patch(id, {
      ...data,
      updatedAt: new Date().toISOString(),
    }).then(() => this.get(id));
  }

  _remove(id: string) {
    return this.collection.doc(id).delete();
  }

  remove(id: string) {
    return this.get(id).then((original: any) =>
      this._remove(id).then(() => original)
    );
  }
}
