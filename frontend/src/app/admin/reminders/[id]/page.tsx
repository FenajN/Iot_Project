"use client";
import ReminderForm from "@/app/components/ReminderForm"; // Client Component
import {
  getReminderById,
  updateReminder,
} from "@/app/services/reminderService";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";

export default function EditReminderPage() {
  const router = useRouter();
  const { id } = useParams();
  const [reminder, setReminder] = useState<any>(null);

  useEffect(() => {
    if (id) {
      const fetchReminder = async () => {
        try {
          const data = await getReminderById(id as string);
          setReminder(data);
        } catch (error) {
          console.error("Failed to fetch reminder", error);
        }
      };
      fetchReminder();
    }
  }, [id]);

  const handleSubmit = async (data: any) => {
    try {
      await updateReminder(id as string, data); // Call the update service to save changes
      router.push("/admin/reminders"); // Redirect to the pet list page after successful update
    } catch (error) {
      console.error("Failed to update reminder", error);
    }
  };

  if (!reminder) return <p>Loading...</p>; // Show loading state if the pet data is still being fetched

  return (
    <div className="p-4">
      <ReminderForm initialData={reminder} onSubmit={handleSubmit} />
    </div>
  );
}
