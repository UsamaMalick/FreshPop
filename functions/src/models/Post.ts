import BaseEntity from './BaseEntity';

export default interface Post extends BaseEntity {
  accountId: string;
  accountType: string;
  contentType: 'blog' | 'product';
  contentId: string;
  body: string;
  media?: string;
}
