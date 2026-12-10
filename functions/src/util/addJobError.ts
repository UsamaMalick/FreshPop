import Job from "../models/contentPoster/Job";
import ScheduleItem from "../models/ScheduleItem";

export default function addJobError(
  currentJob: Job,
  data: { type: string; error: string; item: ScheduleItem; data?: any }
): Job {
  currentJob.failureCount++;
  currentJob.errors.push({
    userId: data.item.userId,
    error: data.error,
    type: data.type,
    data: { item: data.item, ...data.data },
  });

  return currentJob;
}
