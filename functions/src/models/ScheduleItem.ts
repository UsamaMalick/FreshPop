import BaseEntity from './BaseEntity';

export default interface ScheduleItem extends BaseEntity {
  day: number; // Days 1 - 7 | Sunday = 7
  time: string; // '12:00'
  timeUTC: string; // '12:00'
  accountId: string; // Social Profile Account Id
  accountName: string; // Social Profile Account Name
}
