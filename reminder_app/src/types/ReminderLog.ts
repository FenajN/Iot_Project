// types/ReminderLog.ts

export interface ReminderLog {
  _id?: string;
  reminder: string; // ID của Reminder (hoặc Reminder nếu populate)
  status: "notified" | "completed" | "missed";
  executedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}
