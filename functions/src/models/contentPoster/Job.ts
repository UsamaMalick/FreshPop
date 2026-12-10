import BaseEntity from "../BaseEntity";

export default interface Job extends BaseEntity {
  startDate: string;
  endtDate?: string;
  runCount: number;
  successCount: number;
  failureCount: number;
  errors: any[];
}
