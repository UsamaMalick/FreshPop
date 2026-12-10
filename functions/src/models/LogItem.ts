import BaseEntity from './BaseEntity';

export default interface LogItem extends BaseEntity {
  code: string;
  message: string;
  data: any;
  error?: string;
}
