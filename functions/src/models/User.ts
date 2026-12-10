import { Accounts } from './Accounts';
import BaseEntity from './BaseEntity';

export default interface User extends BaseEntity {
  name: string;
  type: string;
  shop: string;
  plan: {
    id: string;
    subscriptionDate: Date;
    provider: string;
  };
  api: {
    products: any[];
    blogs: any[];
  };
  accounts?: Accounts;
  blogs?: any[];
  products?: any[];
  subscription?: any;
}
