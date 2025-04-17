"use client";

import ReminderForm from "@/app/components/ReminderForm";
import { createReminder } from "@/app/services/reminderService";
import { useRouter } from "next/navigation";

export default function CreateReminderPage() {
  const router = useRouter();

  const handleSubmit = async (data: any) => {
    await createReminder(data);
    router.push("/admin/reminders");
  };

  return (
    <div className="p-4">
      <ReminderForm onSubmit={handleSubmit} />
    </div>
  );
}
